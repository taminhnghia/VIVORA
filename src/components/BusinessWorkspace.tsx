import {
  BarChart3,
  Calendar,
  LayoutDashboard,
  Megaphone,
  PanelLeftClose,
  PanelLeftOpen,
  Receipt,
  Scissors,
  Settings,
  Users,
} from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useApp } from '../context/AppContext.tsx';
import { formatDate, formatNumber, formatVnd } from '../i18n/index.ts';
import { PROMOTION_TEMPLATES_40 } from '../shared/masterData.ts';
import { BUSINESS_NAV_5 } from '../shared/navigation.ts';
import type {
  Appointment,
  Branch,
  CustomerRecord,
  OrderRecord,
  Organization,
  Professional,
  PromotionCampaign,
  ServiceItem,
} from '../shared/types.ts';

interface BusinessOverviewPayload {
  organizations: Organization[];
  branches: Branch[];
  staff: Professional[];
  services: ServiceItem[];
  appointments: Appointment[];
  customers: CustomerRecord[];
  orders: OrderRecord[];
  promotions: PromotionCampaign[];
  metrics: {
    revenueVnd: number;
    totalBookings: number;
    totalCustomers: number;
    activePromos: number;
  };
}

type BizSection = 'overview' | 'calendar' | 'customers' | 'services' | 'sales' | 'marketing' | 'reports' | 'settings';

export const BusinessWorkspace: React.FC = () => {
  const { locale, t, apiFetch, setActiveWorkspace, pushToast, dataRevision, bumpRevision } = useApp();
  const [section, setSection] = useState<BizSection>('overview');
  const [data, setData] = useState<BusinessOverviewPayload | null>(null);
  const [error, setError] = useState<string | null>(null);

  // New Service form
  const [sName, setSName] = useState('');
  const [sPrice, setSPrice] = useState('950000');
  const [sDuration, setSDuration] = useState('60');

  // New Promo form
  const [pCode, setPCode] = useState('');
  const [pName, setPName] = useState('');
  const [pPct, setPPct] = useState('10');

  const loadData = useCallback(async () => {
    try {
      setError(null);
      const res = await apiFetch<BusinessOverviewPayload>('/api/business/overview');
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ACCESS_DENIED');
    }
  }, [apiFetch]);

  useEffect(() => {
    void loadData();
  }, [loadData, dataRevision]);

  if (error) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-3xl font-semibold text-[#222D2A] dark:text-[#EDEAE2]">{t.business.title}</h1>
        <p className="text-sm text-[#53615D] dark:text-[#B5C1BC]">{error}</p>
        <button
          onClick={() => setActiveWorkspace('demo')}
          className="px-5 py-2.5 rounded-lg bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715] text-sm font-semibold cursor-pointer"
        >
          {t.hero.demoCta}
        </button>
      </div>
    );
  }

  const updateAptStatus = async (id: string, status: string) => {
    await apiFetch(`/api/business/appointments/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    bumpRevision();
    pushToast(`${id} → ${status}`, 'success');
  };

  const handleCreateService = async (e: React.FormEvent) => {
    e.preventDefault();
    const org = data?.organizations[0];
    const br = data?.branches[0];
    if (!org || !br) return;
    await apiFetch('/api/business/services', {
      method: 'POST',
      body: JSON.stringify({
        organizationId: org.id,
        branchId: br.id,
        name: sName,
        priceVnd: Number(sPrice),
        durationMinutes: Number(sDuration),
      }),
    });
    setSName('');
    bumpRevision();
    pushToast(t.common.save, 'success');
  };

  const handleCreatePromo = async (e: React.FormEvent) => {
    e.preventDefault();
    const org = data?.organizations[0];
    if (!org) return;
    await apiFetch('/api/business/promotions', {
      method: 'POST',
      body: JSON.stringify({
        organizationId: org.id,
        code: pCode,
        name: pName,
        discountPercent: Number(pPct),
      }),
    });
    setPCode('');
    setPName('');
    bumpRevision();
    pushToast(t.common.save, 'success');
  };

  const navItems: { id: BizSection; label: string; icon: React.ElementType }[] = [
    { id: 'overview', label: t.business.nav.overview, icon: LayoutDashboard },
    { id: 'calendar', label: t.business.nav.calendar, icon: Calendar },
    { id: 'customers', label: t.business.nav.customers, icon: Users },
    { id: 'services', label: t.business.nav.services, icon: Scissors },
    { id: 'sales', label: t.business.nav.sales, icon: Receipt },
    { id: 'marketing', label: t.business.nav.marketing, icon: Megaphone },
    { id: 'reports', label: t.business.nav.reports, icon: BarChart3 },
    { id: 'settings', label: t.business.nav.settings, icon: Settings },
  ];

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const chartData = [
    { month: 'Jul', revenue: 18 },
    { month: 'Aug', revenue: 24 },
    { month: 'Sep', revenue: 21 },
    { month: 'Oct', revenue: 29 },
    { month: 'Nov', revenue: 35 },
    { month: 'Dec', revenue: Math.max(12, Math.round((data?.metrics.revenueVnd ?? 0) / 100_000)) },
  ];

  return (
    <div className="max-w-[1440px] mx-auto px-4 md:px-6 py-6 pb-20 flex flex-col lg:flex-row gap-6">
      {/* Collapsible 5-Group SMP 03 Sidebar */}
      <aside className={`${sidebarCollapsed ? 'lg:w-14' : 'lg:w-[212px]'} shrink-0 transition-[width] duration-200`}>
        <div className="mb-3 px-1 flex items-center justify-between gap-2">
          {!sidebarCollapsed && (
            <div className="min-w-0">
              <div className="text-[11px] text-[#6F7D79] truncate">{data?.organizations[0]?.name ?? 'Organization'}</div>
              <div className="font-display text-lg font-semibold text-[#164B43] dark:text-[#EDEAE2] truncate">{t.business.title}</div>
            </div>
          )}
          <button
            onClick={() => setSidebarCollapsed((c) => !c)}
            aria-label={sidebarCollapsed ? t.smp03.expandSidebar : t.smp03.collapseSidebar}
            title={sidebarCollapsed ? t.smp03.expandSidebar : t.smp03.collapseSidebar}
            className="hidden lg:inline-flex p-1.5 rounded border border-[#222D2A]/12 dark:border-[#EDEAE2]/12 text-[#6F7D79] hover:text-[#164B43] dark:hover:text-[#EDEAE2] cursor-pointer shrink-0"
          >
            {sidebarCollapsed ? <PanelLeftOpen className="w-3.5 h-3.5" /> : <PanelLeftClose className="w-3.5 h-3.5" />}
          </button>
        </div>
        <nav className="flex lg:flex-col gap-3 overflow-x-auto pb-2 lg:pb-0">
          {BUSINESS_NAV_5.map((group) => (
            <div key={group.id} className="flex lg:flex-col gap-1 shrink-0">
              {!sidebarCollapsed && (
                <div className="hidden lg:block px-2.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#6F7D79]">
                  {group.label[locale]}
                </div>
              )}
              {group.items.map((item) => {
                const match = navItems.find((n) => n.id === item.tab);
                if (!match) return null;
                const Icon = match.icon;
                const active = section === match.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setSection(match.id)}
                    title={sidebarCollapsed ? match.label : undefined}
                    className={`flex items-center gap-2.5 px-2.5 py-1.5 text-xs rounded-md whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715] font-semibold'
                        : 'text-[#53615D] dark:text-[#B5C1BC] hover:bg-[#EFEBE1] dark:hover:bg-[#18201E]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    {!sidebarCollapsed && <span>{match.label}</span>}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 space-y-8">
        {!data ? (
          <div className="py-12 text-sm text-[#6F7D79]">{t.common.loading}</div>
        ) : (
          <>
            {(section === 'overview' || section === 'reports') && (
              <div className="space-y-8">
                <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
                  <div className="p-5 bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-xl">
                    <div className="text-xs text-[#6F7D79]">{t.business.metrics.revenue}</div>
                    <div className="font-mono text-2xl font-medium text-[#164B43] dark:text-[#D8B784] tabular-nums mt-1">
                      {formatVnd(data.metrics.revenueVnd, locale)}
                    </div>
                  </div>
                  <div className="p-5 bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-xl">
                    <div className="text-xs text-[#6F7D79]">{t.business.metrics.bookings}</div>
                    <div className="font-mono text-2xl font-medium tabular-nums mt-1">{formatNumber(data.metrics.totalBookings, locale)}</div>
                  </div>
                  <div className="p-5 bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-xl">
                    <div className="text-xs text-[#6F7D79]">{t.business.metrics.customers}</div>
                    <div className="font-mono text-2xl font-medium tabular-nums mt-1">{formatNumber(data.metrics.totalCustomers, locale)}</div>
                  </div>
                  <div className="p-5 bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-xl">
                    <div className="text-xs text-[#6F7D79]">{t.business.metrics.activePromos}</div>
                    <div className="font-mono text-2xl font-medium tabular-nums mt-1">{formatNumber(data.metrics.activePromos, locale)}</div>
                  </div>
                </div>

                <div className="p-6 bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-xl">
                  <h2 className="text-sm font-semibold text-[#222D2A] dark:text-[#EDEAE2] mb-4">
                    Synthetic Revenue Trend (Million VND)
                  </h2>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(142,174,160,0.2)" />
                        <XAxis dataKey="month" stroke="#6F7D79" fontSize={12} />
                        <YAxis stroke="#6F7D79" fontSize={12} />
                        <Tooltip />
                        <Bar dataKey="revenue" fill="#164B43" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            )}

            {(section === 'overview' || section === 'calendar') && (
              <div className="bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-xl overflow-hidden">
                <div className="px-5 py-4 border-b border-[#222D2A]/10 dark:border-[#EDEAE2]/10">
                  <h2 className="text-base font-semibold">{t.business.nav.calendar}</h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="border-b border-[#222D2A]/10 dark:border-[#EDEAE2]/10 text-xs text-[#6F7D79]">
                      <tr>
                        <th className="text-left px-4 py-3 font-medium">Time</th>
                        <th className="text-left px-4 py-3 font-medium">Customer</th>
                        <th className="text-left px-4 py-3 font-medium">Service</th>
                        <th className="text-right px-4 py-3 font-medium">Amount</th>
                        <th className="text-left px-4 py-3 font-medium">{t.common.status}</th>
                        <th className="text-right px-4 py-3 font-medium">{t.common.actions}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#222D2A]/6 dark:divide-[#EDEAE2]/6">
                      {data.appointments.map((apt) => (
                        <tr key={apt.id}>
                          <td className="px-4 py-3 font-mono text-xs whitespace-nowrap tabular-nums">
                            {apt.date} {apt.timeSlot}
                          </td>
                          <td className="px-4 py-3">{apt.customerName}</td>
                          <td className="px-4 py-3 max-w-[220px] truncate">{apt.serviceNameSnapshot[locale]}</td>
                          <td className="px-4 py-3 text-right font-mono tabular-nums">{formatVnd(apt.finalPriceVnd, locale)}</td>
                          <td className="px-4 py-3 text-xs">{t.booking.statusLabel[apt.status] ?? apt.status}</td>
                          <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                            {apt.status === 'confirmed' && (
                              <button
                                onClick={() => void updateAptStatus(apt.id, 'checked_in')}
                                className="text-xs font-medium text-[#164B43] dark:text-[#8EAEA0] hover:underline cursor-pointer"
                              >
                                {t.business.checkIn}
                              </button>
                            )}
                            {(apt.status === 'confirmed' || apt.status === 'checked_in') && (
                              <button
                                onClick={() => void updateAptStatus(apt.id, 'completed')}
                                className="text-xs font-medium text-[#1D634E] dark:text-[#79C4A8] hover:underline cursor-pointer"
                              >
                                {t.business.complete}
                              </button>
                            )}
                            {apt.status !== 'completed' && apt.status !== 'cancelled' && (
                              <button
                                onClick={() => void updateAptStatus(apt.id, 'cancelled')}
                                className="text-xs font-medium text-[#9B3030] dark:text-[#E38B85] hover:underline cursor-pointer"
                              >
                                {t.business.cancel}
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {section === 'customers' && (
              <div className="space-y-4">
                <p className="text-xs text-[#6F7D79]">{t.business.crmPrivacyNote}</p>
                <div className="bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-xl overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="border-b border-[#222D2A]/10 dark:border-[#EDEAE2]/10 text-xs text-[#6F7D79]">
                      <tr>
                        <th className="text-left px-4 py-3 font-medium">Name</th>
                        <th className="text-left px-4 py-3 font-medium">Contact</th>
                        <th className="text-left px-4 py-3 font-medium">Segment</th>
                        <th className="text-right px-4 py-3 font-medium">Visits</th>
                        <th className="text-right px-4 py-3 font-medium">Total Spend</th>
                        <th className="text-left px-4 py-3 font-medium">Notes</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#222D2A]/6 dark:divide-[#EDEAE2]/6">
                      {data.customers.map((c) => (
                        <tr key={c.id}>
                          <td className="px-4 py-3 font-medium">{c.fullName}</td>
                          <td className="px-4 py-3 text-xs text-[#53615D] dark:text-[#B5C1BC]">{c.email}</td>
                          <td className="px-4 py-3 text-xs capitalize">{c.segment}</td>
                          <td className="px-4 py-3 text-right font-mono tabular-nums">{c.visitCount}</td>
                          <td className="px-4 py-3 text-right font-mono tabular-nums">{formatVnd(c.totalSpentVnd, locale)}</td>
                          <td className="px-4 py-3 text-xs text-[#6F7D79] max-w-[240px] truncate">{c.notes}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {section === 'services' && (
              <div className="grid lg:grid-cols-12 gap-6">
                <form
                  onSubmit={handleCreateService}
                  className="lg:col-span-4 p-5 bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-xl space-y-3 h-fit"
                >
                  <h2 className="text-base font-semibold">{t.business.newService}</h2>
                  <input
                    value={sName}
                    onChange={(e) => setSName(e.target.value)}
                    placeholder={t.business.serviceName}
                    required
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 bg-transparent"
                  />
                  <input
                    type="number"
                    value={sPrice}
                    onChange={(e) => setSPrice(e.target.value)}
                    placeholder={t.business.priceVnd}
                    required
                    className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 bg-transparent"
                  />
                  <input
                    type="number"
                    value={sDuration}
                    onChange={(e) => setSDuration(e.target.value)}
                    placeholder={t.business.durationMin}
                    required
                    className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 bg-transparent"
                  />
                  <button
                    type="submit"
                    className="w-full py-2.5 text-xs font-semibold rounded-lg bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715] cursor-pointer"
                  >
                    {t.business.saveService}
                  </button>
                </form>

                <div className="lg:col-span-8 divide-y divide-[#222D2A]/10 dark:divide-[#EDEAE2]/10 border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-xl bg-[#FFFFFF] dark:bg-[#18201E]">
                  {data.services.map((srv) => (
                    <div key={srv.id} className="px-5 py-4 flex items-center justify-between gap-4">
                      <div>
                        <div className="font-medium text-sm">{srv.name[locale]}</div>
                        <div className="text-xs text-[#6F7D79]">{srv.industryCode} · {srv.durationMinutes} min</div>
                      </div>
                      <div className="font-mono text-sm tabular-nums">{formatVnd(srv.priceVnd, locale)}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {section === 'sales' && (
              <div className="bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-xl overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="border-b border-[#222D2A]/10 dark:border-[#EDEAE2]/10 text-xs text-[#6F7D79]">
                    <tr>
                      <th className="text-left px-4 py-3 font-medium">Order</th>
                      <th className="text-left px-4 py-3 font-medium">Customer</th>
                      <th className="text-left px-4 py-3 font-medium">Date</th>
                      <th className="text-right px-4 py-3 font-medium">Total</th>
                      <th className="text-left px-4 py-3 font-medium">Payment</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#222D2A]/6 dark:divide-[#EDEAE2]/6">
                    {data.orders.map((ord) => (
                      <tr key={ord.id}>
                        <td className="px-4 py-3 font-mono text-xs">{ord.id}</td>
                        <td className="px-4 py-3">{ord.customerName}</td>
                        <td className="px-4 py-3 text-xs text-[#6F7D79]">{formatDate(ord.createdAt, locale)}</td>
                        <td className="px-4 py-3 text-right font-mono tabular-nums">{formatVnd(ord.totalVnd, locale)}</td>
                        <td className="px-4 py-3 text-xs">{ord.paymentStatus}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {section === 'marketing' && (
              <div className="space-y-8">
                <div className="grid lg:grid-cols-12 gap-6">
                  <form
                    onSubmit={handleCreatePromo}
                    className="lg:col-span-4 p-5 bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-xl space-y-3 h-fit"
                  >
                    <h2 className="text-base font-semibold">{t.business.newPromo}</h2>
                    <input
                      value={pCode}
                      onChange={(e) => setPCode(e.target.value)}
                      placeholder={t.business.promoCode}
                      required
                      className="w-full px-3 py-2 text-sm font-mono uppercase rounded-lg border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 bg-transparent"
                    />
                    <input
                      value={pName}
                      onChange={(e) => setPName(e.target.value)}
                      placeholder="Campaign title"
                      required
                      className="w-full px-3 py-2 text-sm rounded-lg border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 bg-transparent"
                    />
                    <input
                      type="number"
                      min={1}
                      max={70}
                      value={pPct}
                      onChange={(e) => setPPct(e.target.value)}
                      placeholder={t.business.discountPct}
                      required
                      className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 bg-transparent"
                    />
                    <button
                      type="submit"
                      className="w-full py-2.5 text-xs font-semibold rounded-lg bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715] cursor-pointer"
                    >
                      {t.business.savePromo}
                    </button>
                  </form>

                  <div className="lg:col-span-8 divide-y divide-[#222D2A]/10 dark:divide-[#EDEAE2]/10 border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-xl bg-[#FFFFFF] dark:bg-[#18201E]">
                    {data.promotions.map((p) => (
                      <div key={p.id} className="px-5 py-4 flex items-center justify-between gap-4">
                        <div>
                          <div className="font-mono text-xs text-[#164B43] dark:text-[#D8B784]">{p.code} · {p.templateCode} · {p.ruleType}</div>
                          <div className="text-sm font-medium mt-0.5">{p.name[locale]}</div>
                        </div>
                        <div className="text-xs font-mono text-[#6F7D79] tabular-nums">
                          {p.usedCount}/{p.usageLimit}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-semibold mb-3">Promotion Template Registry (40 Templates — 7 Active Engines)</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2 text-xs text-[#6F7D79]">
                    {PROMOTION_TEMPLATES_40.map((tpl) => (
                      <div key={tpl} className="py-1.5 border-b border-[#222D2A]/8 dark:border-[#EDEAE2]/8 truncate">
                        {tpl}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {section === 'settings' && (
              <div className="grid md:grid-cols-2 gap-6">
                <div className="p-5 bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-xl space-y-3">
                  <h2 className="text-base font-semibold">{t.business.branches}</h2>
                  {data.branches.map((br) => (
                    <div key={br.id} className="py-2 border-b border-[#222D2A]/6 dark:border-[#EDEAE2]/6 last:border-0 text-sm">
                      <div className="font-medium">{br.name}</div>
                      <div className="text-xs text-[#6F7D79]">{br.address} · {br.openTime}–{br.closeTime}</div>
                    </div>
                  ))}
                </div>
                <div className="p-5 bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-xl space-y-3">
                  <h2 className="text-base font-semibold">{t.business.staff}</h2>
                  {data.staff.map((st) => (
                    <div key={st.id} className="py-2 border-b border-[#222D2A]/6 dark:border-[#EDEAE2]/6 last:border-0 text-sm">
                      <div className="font-medium">{st.fullName}</div>
                      <div className="text-xs text-[#6F7D79]">{st.specialty[locale]} · {st.roleId}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
};
