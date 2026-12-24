import { AlertTriangle, Briefcase, Minus, Package, Plus, Send, ShieldCheck, Sparkles, Trash2, User, X } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import { AUTH_ONE_TAP_STRINGS } from '../i18n/authOneTap.ts';
import { formatDate, formatVnd } from '../i18n/index.ts';
import type { Appointment, OrderRecord } from '../shared/types.ts';

// --- Customer Bookings View ---
export const BookingsView: React.FC = () => {
  const { locale, t, user, apiFetch, setAuthOpen, setConsumerView, pushToast, dataRevision, bumpRevision } = useApp();
  const [bookings, setBookings] = useState<Appointment[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    Promise.all([
      apiFetch<{ bookings: Appointment[] }>('/api/bookings'),
      apiFetch<{ orders: OrderRecord[] }>('/api/orders'),
    ])
      .then(([b, o]) => {
        setBookings(b.bookings);
        setOrders(o.orders);
      })
      .catch(() => pushToast(t.common.error, 'error'))
      .finally(() => setLoading(false));
  }, [apiFetch, dataRevision, pushToast, t.common.error, user]);

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-4xl font-semibold text-[#222D2A] dark:text-[#EDEAE2]">{t.nav.bookings}</h1>
        <p className="text-sm text-[#53615D] dark:text-[#B5C1BC] mt-3">{t.booking.emptyBookings}</p>
        <button
          onClick={() => setAuthOpen(true)}
          className="mt-6 px-5 py-2.5 rounded-lg bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715] text-sm font-semibold cursor-pointer"
        >
          {t.nav.signIn}
        </button>
      </div>
    );
  }

  const handleCancel = async (id: string) => {
    await apiFetch(`/api/bookings/${id}/cancel`, { method: 'POST' });
    bumpRevision();
    pushToast(t.booking.cancelBooking, 'info');
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-10 space-y-12 pb-20">
      <div className="flex items-end justify-between gap-4">
        <h1 className="font-display text-4xl font-semibold text-[#222D2A] dark:text-[#EDEAE2]">{t.nav.bookings}</h1>
        <button
          onClick={() => setConsumerView('explore')}
          className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715] cursor-pointer"
        >
          {t.sections.bookNow}
        </button>
      </div>

      {loading ? (
        <div className="text-sm text-[#6F7D79]">{t.common.loading}</div>
      ) : bookings.length === 0 ? (
        <div className="py-12 text-center border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-xl bg-[#FFFFFF] dark:bg-[#18201E]">
          <p className="text-sm text-[#53615D] dark:text-[#B5C1BC]">{t.booking.emptyBookings}</p>
        </div>
      ) : (
        <div className="divide-y divide-[#222D2A]/10 dark:divide-[#EDEAE2]/10 border-y border-[#222D2A]/10 dark:border-[#EDEAE2]/10">
          {bookings.map((apt) => (
            <div key={apt.id} className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="text-xs text-[#6F7D79] dark:text-[#8B9A94]">
                  {formatDate(apt.date, locale)} · {apt.timeSlot}–{apt.endTime} · {t.booking.statusLabel[apt.status] ?? apt.status}
                </div>
                <h2 className="text-base font-semibold text-[#222D2A] dark:text-[#EDEAE2] mt-1">
                  {apt.serviceNameSnapshot[locale]}
                </h2>
                <div className="text-xs text-[#53615D] dark:text-[#B5C1BC] mt-1">
                  {apt.professionalName}
                  {apt.promotionCode ? ` · ${apt.promotionCode}` : ''}
                </div>
              </div>
              <div className="flex items-center gap-4">
                <span className="font-mono text-sm font-medium text-[#164B43] dark:text-[#EDEAE2] tabular-nums">
                  {formatVnd(apt.finalPriceVnd, locale)}
                </span>
                {apt.status !== 'cancelled' && apt.status !== 'completed' && (
                  <button
                    onClick={() => void handleCancel(apt.id)}
                    className="px-3 py-1.5 text-xs font-medium rounded-lg border border-[#9B3030]/30 text-[#9B3030] dark:text-[#E38B85] cursor-pointer"
                  >
                    {t.booking.cancelBooking}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {orders.length > 0 && (
        <section>
          <h2 className="font-display text-2xl font-semibold text-[#222D2A] dark:text-[#EDEAE2] mb-4">
            {t.commerce.orderHistory}
          </h2>
          <div className="divide-y divide-[#222D2A]/10 dark:divide-[#EDEAE2]/10 border-y border-[#222D2A]/10 dark:border-[#EDEAE2]/10">
            {orders.map((ord) => (
              <div key={ord.id} className="py-4 flex items-center justify-between gap-4 text-sm">
                <div>
                  <div className="font-mono text-xs text-[#6F7D79]">{ord.id} · {formatDate(ord.createdAt, locale)}</div>
                  <div className="font-medium text-[#222D2A] dark:text-[#EDEAE2] mt-0.5">
                    {ord.items.map((i) => `${i.name[locale]} ×${i.qty}`).join(', ')}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-mono font-medium tabular-nums text-[#164B43] dark:text-[#EDEAE2]">
                    {formatVnd(ord.totalVnd, locale)}
                  </div>
                  <div className="text-xs text-[#6F7D79]">{ord.status}</div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

// --- 3-Step Smart Booking Modal ---
export const BookingModal: React.FC = () => {
  const {
    locale,
    t,
    bookingService,
    closeBooking,
    publicData,
    user,
    setAuthOpen,
    apiFetch,
    pushToast,
    bumpRevision,
    setConsumerView,
  } = useApp();

  const pros = (publicData?.professionals ?? []).filter(
    (p) => !bookingService || p.organizationId === bookingService.organizationId
  );

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [proId, setProId] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [slot, setSlot] = useState('15:00');
  const [promoCode, setPromoCode] = useState('');
  const [notes, setNotes] = useState('');
  const [preview, setPreview] = useState<{
    baseAmountVnd: number;
    discountVnd: number;
    finalAmountVnd: number;
    pointsMultiplier: number;
    appliedCode?: string;
    reason: string;
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (bookingService) {
      setStep(1);
      const firstPro = pros[0];
      setProId(firstPro?.id ?? '');
      setSlot(firstPro?.availableSlots[0] ?? '15:00');
      setPromoCode('');
      setNotes('');
      setPreview(null);
    }
  }, [bookingService]);

  const runPreview = async (codeOverride?: string) => {
    if (!bookingService) return;
    const res = await apiFetch<typeof preview>('/api/promotions/preview', {
      method: 'POST',
      body: JSON.stringify({
        serviceId: bookingService.id,
        baseAmountVnd: bookingService.priceVnd,
        code: (codeOverride ?? promoCode) || undefined,
        timeSlot: slot,
        isRegulated: bookingService.regulated,
      }),
    });
    setPreview(res);
  };

  useEffect(() => {
    if (bookingService && step === 3) {
      void runPreview();
    }
  }, [bookingService, step, slot]);

  if (!bookingService) return null;

  const selectedPro = pros.find((p) => p.id === proId) ?? pros[0];

  const handleConfirm = async () => {
    if (!user) {
      setAuthOpen(true);
      return;
    }
    if (!selectedPro) return;
    setSubmitting(true);
    try {
      await apiFetch('/api/bookings', {
        method: 'POST',
        body: JSON.stringify({
          serviceId: bookingService.id,
          professionalId: selectedPro.id,
          date,
          timeSlot: slot,
          promotionCode: promoCode.trim() || undefined,
          notes: notes.trim() || undefined,
        }),
      });
      bumpRevision();
      pushToast(t.booking.confirmedTitle, 'success');
      closeBooking();
      setConsumerView('bookings');
    } catch (err) {
      const msg = err instanceof Error && err.message === 'DOUBLE_BOOKING_CONFLICT'
        ? t.booking.doubleBookedError
        : t.common.error;
      pushToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const finalPrice = preview?.finalAmountVnd ?? bookingService.priceVnd;
  const estPoints = Math.floor((finalPrice / 10_000) * (preview?.pointsMultiplier ?? 1));

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4">
      <div className="vivora-modal w-full max-w-lg bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 rounded-xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="px-6 py-4 border-b border-[#222D2A]/10 dark:border-[#EDEAE2]/10 flex items-center justify-between">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#222D2A] dark:text-[#EDEAE2]">
              {t.booking.title}
            </h2>
            <div className="text-xs text-[#6F7D79] mt-0.5">
              {step === 1 ? t.booking.step1 : step === 2 ? t.booking.step2 : t.booking.step3}
            </div>
          </div>
          <button onClick={closeBooking} aria-label={t.common.close} className="p-2 text-[#6F7D79] cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {step === 1 && (
            <div className="space-y-4">
              <div className="text-xs text-[#6F7D79]">{bookingService.durationMinutes} {t.sections.minutes}</div>
              <h3 className="text-xl font-semibold text-[#222D2A] dark:text-[#EDEAE2]">{bookingService.name[locale]}</h3>
              <p className="text-sm text-[#53615D] dark:text-[#B5C1BC]">{bookingService.description[locale]}</p>
              <div className="font-mono text-2xl font-medium text-[#164B43] dark:text-[#D8B784] tabular-nums">
                {formatVnd(bookingService.priceVnd, locale)}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div>
                <label className="text-xs font-medium text-[#53615D] dark:text-[#B5C1BC] block mb-2">
                  {t.booking.selectPro}
                </label>
                <div className="space-y-2">
                  {pros.map((pro) => (
                    <button
                      key={pro.id}
                      onClick={() => {
                        setProId(pro.id);
                        setSlot(pro.availableSlots[0] ?? '15:00');
                      }}
                      className={`w-full text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                        selectedPro?.id === pro.id
                          ? 'border-[#164B43] bg-[#E5ECE9]/50 dark:border-[#8EAEA0] dark:bg-[#202A27]'
                          : 'border-[#222D2A]/12 dark:border-[#EDEAE2]/12'
                      }`}
                    >
                      <div className="text-sm font-semibold text-[#222D2A] dark:text-[#EDEAE2]">{pro.fullName}</div>
                      <div className="text-xs text-[#6F7D79]">{pro.specialty[locale]}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-[#53615D] dark:text-[#B5C1BC] block mb-1.5">
                  {t.booking.selectDate}
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 bg-transparent"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-[#53615D] dark:text-[#B5C1BC] block mb-2">
                  {t.booking.selectTime}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(selectedPro?.availableSlots ?? ['10:00', '13:30', '15:00', '17:00']).map((s) => (
                    <button
                      key={s}
                      onClick={() => setSlot(s)}
                      className={`py-2 text-xs font-mono rounded-lg border cursor-pointer tabular-nums ${
                        slot === s
                          ? 'bg-[#164B43] text-[#F8F5ED] border-[#164B43] dark:bg-[#8EAEA0] dark:text-[#111715]'
                          : 'border-[#222D2A]/15 dark:border-[#EDEAE2]/15'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-[#EFEBE1]/60 dark:bg-[#202A27] text-sm space-y-1">
                <div className="font-semibold text-[#222D2A] dark:text-[#EDEAE2]">{bookingService.name[locale]}</div>
                <div className="text-xs text-[#53615D] dark:text-[#B5C1BC]">
                  {selectedPro?.fullName} · {date} · {slot}
                </div>
              </div>

              <div className="flex gap-2">
                <input
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                  placeholder={t.booking.promoPlaceholder}
                  className="flex-1 px-3 py-2 text-xs font-mono rounded-lg border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 bg-transparent uppercase"
                />
                <button
                  onClick={() => void runPreview(promoCode)}
                  className="px-4 py-2 text-xs font-semibold rounded-lg border border-[#164B43] text-[#164B43] dark:border-[#8EAEA0] dark:text-[#8EAEA0] cursor-pointer"
                >
                  {t.booking.applyPromo}
                </button>
              </div>

              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={2}
                placeholder={t.booking.notesPlaceholder}
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 bg-transparent"
              />

              <div className="border-t border-[#222D2A]/10 dark:border-[#EDEAE2]/10 pt-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#53615D] dark:text-[#B5C1BC]">{t.booking.subtotal}</span>
                  <span className="font-mono tabular-nums">{formatVnd(bookingService.priceVnd, locale)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#53615D] dark:text-[#B5C1BC]">
                    {t.booking.discount} {preview?.appliedCode ? `(${preview.appliedCode})` : ''}
                  </span>
                  <span className="font-mono tabular-nums text-[#1D634E] dark:text-[#79C4A8]">
                    -{formatVnd(preview?.discountVnd ?? 0, locale)}
                  </span>
                </div>
                <div className="flex justify-between font-semibold text-base pt-2 border-t border-[#222D2A]/10 dark:border-[#EDEAE2]/10">
                  <span>{t.booking.total}</span>
                  <span className="font-mono tabular-nums text-[#164B43] dark:text-[#D8B784]">
                    {formatVnd(finalPrice, locale)}
                  </span>
                </div>
                <div className="flex justify-between text-xs text-[#6F7D79]">
                  <span>{t.booking.pointsToEarn}</span>
                  <span className="font-mono tabular-nums">+{estPoints} VP</span>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="px-6 py-4 border-t border-[#222D2A]/10 dark:border-[#EDEAE2]/10 flex items-center justify-between gap-3">
          {step > 1 ? (
            <button
              onClick={() => setStep((s) => (s - 1) as 1 | 2)}
              className="px-4 py-2 text-xs font-medium rounded-lg border border-[#222D2A]/20 dark:border-[#EDEAE2]/20 cursor-pointer"
            >
              {t.common.back}
            </button>
          ) : (
            <div />
          )}
          {step < 3 ? (
            <button
              onClick={() => setStep((s) => (s + 1) as 2 | 3)}
              className="px-5 py-2 text-xs font-semibold rounded-lg bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715] cursor-pointer"
            >
              {t.common.next}
            </button>
          ) : (
            <button
              onClick={() => void handleConfirm()}
              disabled={submitting}
              className="px-5 py-2 text-xs font-semibold rounded-lg bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715] disabled:opacity-50 cursor-pointer"
            >
              {submitting ? t.common.loading : t.booking.confirmBooking}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

// --- Shopping Bag & Sandbox Checkout Drawer ---
export const CartDrawer: React.FC = () => {
  const {
    locale,
    t,
    cart,
    cartOpen,
    setCartOpen,
    updateCartQty,
    clearCart,
    user,
    setAuthOpen,
    apiFetch,
    pushToast,
    bumpRevision,
    setConsumerView,
  } = useApp();

  const [address, setAddress] = useState('12 Nguyễn Huệ, Quận 1, TP. Hồ Chí Minh');
  const [method, setMethod] = useState<'sandbox_qr' | 'sandbox_payos' | 'bank_transfer' | 'cash_at_venue'>('sandbox_qr');
  const [promoCode, setPromoCode] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!cartOpen) return null;

  const subtotal = cart.reduce((sum, l) => sum + l.product.priceVnd * l.qty, 0);

  const handleCheckout = async () => {
    if (!user) {
      setCartOpen(false);
      setAuthOpen(true);
      return;
    }
    setSubmitting(true);
    try {
      await apiFetch('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          items: cart.map((l) => ({ productId: l.product.id, qty: l.qty })),
          shippingAddress: address,
          paymentMethod: method,
          promotionCode: promoCode.trim() || undefined,
        }),
      });
      clearCart();
      setCartOpen(false);
      bumpRevision();
      pushToast(t.commerce.orderConfirmed, 'success');
      setConsumerView('bookings');
    } catch {
      pushToast(t.common.error, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/45 flex justify-end">
      <div className="vivora-drawer w-full max-w-md bg-[#FFFFFF] dark:bg-[#18201E] h-full flex flex-col border-l border-[#222D2A]/15 dark:border-[#EDEAE2]/15">
        <div className="px-6 py-4 border-b border-[#222D2A]/10 dark:border-[#EDEAE2]/10 flex items-center justify-between">
          <h2 className="font-display text-2xl font-semibold text-[#222D2A] dark:text-[#EDEAE2]">
            {t.commerce.cartTitle}
          </h2>
          <button onClick={() => setCartOpen(false)} aria-label={t.common.close} className="p-2 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {cart.length === 0 ? (
            <p className="text-sm text-[#6F7D79] text-center py-12">{t.commerce.emptyCart}</p>
          ) : (
            <>
              <div className="divide-y divide-[#222D2A]/10 dark:divide-[#EDEAE2]/10">
                {cart.map((line) => (
                  <div key={line.product.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-[#222D2A] dark:text-[#EDEAE2] truncate">
                        {line.product.name[locale]}
                      </div>
                      <div className="font-mono text-xs text-[#6F7D79] tabular-nums">
                        {formatVnd(line.product.priceVnd, locale)}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => updateCartQty(line.product.id, line.qty - 1)}
                        className="p-1.5 rounded border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 cursor-pointer"
                        aria-label="Decrease"
                      >
                        {line.qty === 1 ? <Trash2 className="w-3.5 h-3.5" /> : <Minus className="w-3.5 h-3.5" />}
                      </button>
                      <span className="font-mono text-xs w-5 text-center tabular-nums">{line.qty}</span>
                      <button
                        onClick={() => updateCartQty(line.product.id, Math.min(line.product.stockQty, line.qty + 1))}
                        className="p-1.5 rounded border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 cursor-pointer"
                        aria-label="Increase"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-3 pt-4 border-t border-[#222D2A]/10 dark:border-[#EDEAE2]/10">
                <input
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                  placeholder={t.booking.promoPlaceholder}
                  className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 bg-transparent uppercase"
                />
                <input
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder={t.commerce.shippingAddress}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 bg-transparent"
                />
                <select
                  value={method}
                  onChange={(e) => setMethod(e.target.value as typeof method)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 bg-transparent"
                >
                  <option value="sandbox_qr" className="bg-white dark:bg-[#18201E]">{t.commerce.sandboxQr}</option>
                  <option value="sandbox_payos" className="bg-white dark:bg-[#18201E]">{t.commerce.sandboxPayos}</option>
                  <option value="bank_transfer" className="bg-white dark:bg-[#18201E]">{t.commerce.bankTransfer}</option>
                  <option value="cash_at_venue" className="bg-white dark:bg-[#18201E]">{t.commerce.cashAtVenue}</option>
                </select>
              </div>
            </>
          )}
        </div>

        {cart.length > 0 && (
          <div className="p-6 border-t border-[#222D2A]/10 dark:border-[#EDEAE2]/10 space-y-3">
            <div className="flex justify-between text-sm font-semibold">
              <span>{t.booking.subtotal}</span>
              <span className="font-mono tabular-nums text-[#164B43] dark:text-[#D8B784]">
                {formatVnd(subtotal, locale)}
              </span>
            </div>
            <button
              onClick={() => void handleCheckout()}
              disabled={submitting}
              className="w-full py-3 rounded-lg bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715] text-sm font-semibold disabled:opacity-50 cursor-pointer"
            >
              {submitting ? t.common.loading : t.commerce.placeOrder}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

// --- Unified Auth Modal (1-Tap Google ID + Role Onboarding) ---
declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: {
          initialize: (cfg: {
            client_id: string;
            callback: (resp: { credential?: string }) => void;
            auto_select?: boolean;
          }) => void;
          renderButton: (el: HTMLElement, opts: Record<string, unknown>) => void;
        };
      };
    };
  }
}

export const AuthModal: React.FC = () => {
  const {
    locale,
    t,
    authOpen,
    setAuthOpen,
    loginWithEmail,
    registerAccount,
    loginWithGoogle,
    googleClientId,
    enterDemoPersona,
    setActiveWorkspace,
    publicData,
    pushToast,
  } = useApp();
  const s = AUTH_ONE_TAP_STRINGS[locale];
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [persona, setPersona] = useState('customer');
  const [loading, setLoading] = useState(false);
  const [showEmailForm, setShowEmailForm] = useState(false);
  const googleBtnRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!authOpen || !googleClientId || !googleBtnRef.current) return;
    let cancelled = false;
    const renderGoogleBtn = () => {
      if (cancelled || !googleBtnRef.current || !window.google?.accounts?.id) return;
      googleBtnRef.current.innerHTML = '';
      window.google.accounts.id.initialize({
        client_id: googleClientId,
        callback: (resp) => {
          if (!resp.credential) return;
          setLoading(true);
          loginWithGoogle(resp.credential, persona)
            .catch(() => pushToast(t.common.error, 'error'))
            .finally(() => setLoading(false));
        },
      });
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: 'outline',
        size: 'large',
        width: 360,
        text: 'continue_with',
        shape: 'rectangular',
      });
    };

    if (window.google?.accounts?.id) {
      renderGoogleBtn();
      return () => {
        cancelled = true;
      };
    }

    const existing = document.querySelector<HTMLScriptElement>('script[src="https://accounts.google.com/gsi/client"]');
    if (existing) {
      existing.addEventListener('load', renderGoogleBtn, { once: true });
      return () => {
        cancelled = true;
      };
    }
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = renderGoogleBtn;
    document.head.appendChild(script);
    return () => {
      cancelled = true;
    };
  }, [authOpen, googleClientId, loginWithGoogle, persona, pushToast, t.common.error]);

  if (!authOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === 'login') {
        await loginWithEmail(email, password);
      } else {
        await registerAccount({ email, password, fullName, persona });
      }
    } catch {
      pushToast(t.common.error, 'error');
    } finally {
      setLoading(false);
    }
  };

  const quickRoles = [
    { id: 'consumer', onboarding: 'customer', icon: User, ...s.roles.consumer },
    { id: 'business_owner', onboarding: 'business_owner', icon: Briefcase, ...s.roles.business_owner },
    { id: 'professional', onboarding: 'professional', icon: Sparkles, ...s.roles.professional },
    { id: 'supplier', onboarding: 'supplier', icon: Package, ...s.roles.supplier },
    ...(publicData?.demoLoginEnabled
      ? [{ id: 'platform_admin', onboarding: 'customer', icon: ShieldCheck, ...s.roles.platform_admin }]
      : []),
  ];

  const handleOneTapRole = async (roleId: string, onboarding: string) => {
    setPersona(onboarding);
    if (publicData?.demoLoginEnabled) {
      setLoading(true);
      try {
        await enterDemoPersona(roleId);
        setAuthOpen(false);
      } catch {
        pushToast(t.common.error, 'error');
      } finally {
        setLoading(false);
      }
    } else {
      setMode('register');
      setShowEmailForm(true);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) setAuthOpen(false);
      }}
    >
      <div className="vivora-modal w-full max-w-md max-h-[92vh] overflow-y-auto bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 rounded-xl p-5 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#164B43] dark:text-[#8EAEA0]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#164B43] dark:bg-[#8EAEA0] vivora-live-dot" />
              <span>{s.badge}</span>
            </div>
            <h2 className="font-display text-2xl font-semibold leading-tight text-[#222D2A] dark:text-[#EDEAE2]">
              {s.title}
            </h2>
            <p className="text-xs text-[#53615D] dark:text-[#B5C1BC]">{s.subtitle}</p>
          </div>
          <button
            onClick={() => setAuthOpen(false)}
            aria-label={t.common.close}
            className="p-1.5 rounded-md hover:bg-[#EFEBE1] dark:hover:bg-[#202A27] cursor-pointer vivora-btn-press"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Official Google Identity Services Button (active when GOOGLE_CLIENT_ID configured) */}
        {googleClientId ? (
          <div className="space-y-1.5">
            <div ref={googleBtnRef} className="flex justify-center min-h-[42px]" />
            <p className="text-[11px] text-center text-[#53615D] dark:text-[#B5C1BC]">{s.googleReadyNote}</p>
          </div>
        ) : (
          <div className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-[#EFEBE1] dark:bg-[#202A27] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10">
            <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
              <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
              <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
              <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
              <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
            </svg>
            <p className="text-[11px] leading-snug text-[#53615D] dark:text-[#B5C1BC]">{s.googlePendingNote}</p>
          </div>
        )}

        {/* 1-Tap Role Cards */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[11px] font-semibold text-[#53615D] dark:text-[#B5C1BC]">
            <span>{s.rolesTitle}</span>
            {publicData?.demoLoginEnabled && (
              <span className="text-[#9E7C48] dark:text-[#D8B784]">{s.demoTag}</span>
            )}
          </div>
          <div className="grid grid-cols-2 gap-2">
            {quickRoles.map((r) => {
              const Icon = r.icon;
              return (
                <button
                  key={r.id}
                  type="button"
                  disabled={loading}
                  onClick={() => handleOneTapRole(r.id, r.onboarding)}
                  className={`vivora-card-lift text-left p-2.5 rounded-lg border border-[#222D2A]/12 dark:border-[#EDEAE2]/12 hover:border-[#164B43] dark:hover:border-[#8EAEA0] bg-[#F8F5ED]/60 dark:bg-[#111715]/60 cursor-pointer flex items-start gap-2.5 ${
                    r.id === 'platform_admin' ? 'col-span-2' : ''
                  }`}
                >
                  <div className="w-7 h-7 rounded-md bg-[#E5ECE9] dark:bg-[#202A27] text-[#164B43] dark:text-[#8EAEA0] flex items-center justify-center shrink-0">
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#222D2A] dark:text-[#EDEAE2] truncate">{r.label}</p>
                    <p className="text-[10.5px] text-[#53615D] dark:text-[#B5C1BC] leading-tight line-clamp-1">{r.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Toggle Email/Password Section */}
        <div className="pt-2 border-t border-[#222D2A]/10 dark:border-[#EDEAE2]/10 space-y-3">
          <button
            type="button"
            onClick={() => setShowEmailForm((prev) => !prev)}
            className="w-full flex items-center justify-between text-xs font-medium text-[#53615D] dark:text-[#B5C1BC] hover:text-[#164B43] dark:hover:text-[#EDEAE2] cursor-pointer py-1"
          >
            <span>{s.emailDivider}</span>
            <span>{showEmailForm ? '−' : '+'}</span>
          </button>

          {showEmailForm && (
            <div className="vivora-enter space-y-3">
              <div className="flex gap-1 p-1 bg-[#EFEBE1] dark:bg-[#202A27] rounded-lg text-xs">
                <button
                  type="button"
                  onClick={() => setMode('login')}
                  className={`flex-1 py-1.5 rounded-md font-medium cursor-pointer transition-colors ${mode === 'login' ? 'bg-white dark:bg-[#18201E]' : ''}`}
                >
                  {t.auth.signInBtn}
                </button>
                <button
                  type="button"
                  onClick={() => setMode('register')}
                  className={`flex-1 py-1.5 rounded-md font-medium cursor-pointer transition-colors ${mode === 'register' ? 'bg-white dark:bg-[#18201E]' : ''}`}
                >
                  {t.auth.registerBtn}
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-2.5">
                {mode === 'register' && (
                  <input
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={t.auth.fullName}
                    required
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 bg-transparent"
                  />
                )}
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.auth.email}
                  required
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 bg-transparent"
                />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t.auth.password}
                  minLength={8}
                  required
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 bg-transparent"
                />
                {mode === 'register' && (
                  <select
                    value={persona}
                    onChange={(e) => setPersona(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 bg-transparent"
                  >
                    <option value="customer" className="bg-white dark:bg-[#18201E]">Personal Customer</option>
                    <option value="family_caregiver" className="bg-white dark:bg-[#18201E]">Family Caregiver</option>
                    <option value="business_owner" className="bg-white dark:bg-[#18201E]">Business Owner (Pending Verify)</option>
                    <option value="professional" className="bg-white dark:bg-[#18201E]">Professional (Pending Verify)</option>
                  </select>
                )}
                <button
                  type="submit"
                  disabled={loading}
                  className="vivora-btn-press w-full py-2.5 rounded-lg bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715] text-sm font-semibold cursor-pointer"
                >
                  {loading ? t.common.loading : mode === 'login' ? t.auth.signInBtn : t.auth.registerBtn}
                </button>
              </form>
            </div>
          )}
        </div>

        {publicData?.demoLoginEnabled && (
          <button
            type="button"
            onClick={() => {
              setAuthOpen(false);
              setActiveWorkspace('demo');
            }}
            className="vivora-btn-press w-full py-2 rounded-lg border border-[#164B43]/35 text-[#164B43] dark:border-[#8EAEA0]/35 dark:text-[#8EAEA0] text-xs font-semibold hover:border-[#164B43] dark:hover:border-[#8EAEA0] cursor-pointer"
          >
            {t.auth.demoQuickStart}
          </button>
        )}
        <p className="text-[11px] text-[#6F7D79]">{t.auth.forgotPasswordNote}</p>
      </div>
    </div>
  );
};

// --- Safe AI / Guided Concierge Drawer ---
export const ConciergeDrawer: React.FC = () => {
  const { locale, t, conciergeOpen, setConciergeOpen, apiFetch } = useApp();
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<{ role: 'user' | 'assistant'; text: string; mode?: string }[]>([]);
  const [sending, setSending] = useState(false);

  if (!conciergeOpen) return null;

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', text: trimmed }]);
    setSending(true);
    try {
      const res = await apiFetch<{ mode: string; reply: string }>('/api/ai/concierge', {
        method: 'POST',
        body: JSON.stringify({ message: trimmed, locale }),
      });
      setMessages((prev) => [...prev, { role: 'assistant', text: res.reply, mode: res.mode }]);
    } catch {
      setMessages((prev) => [...prev, { role: 'assistant', text: t.common.error, mode: 'guided_non_ai' }]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/45 flex justify-end">
      <div className="vivora-drawer w-full max-w-md bg-[#FFFFFF] dark:bg-[#18201E] h-full flex flex-col border-l border-[#222D2A]/15 dark:border-[#EDEAE2]/15">
        <div className="px-6 py-4 border-b border-[#222D2A]/10 dark:border-[#EDEAE2]/10 flex items-center justify-between">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#222D2A] dark:text-[#EDEAE2]">
              {t.concierge.title}
            </h2>
            <p className="text-xs text-[#6F7D79] mt-0.5">{t.concierge.subtitle}</p>
          </div>
          <button onClick={() => setConciergeOpen(false)} aria-label={t.common.close} className="p-2 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 py-3 bg-[#EFEBE1]/70 dark:bg-[#202A27] text-[11px] text-[#53615D] dark:text-[#B5C1BC] flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-[#9B6418] dark:text-[#E3BA78] shrink-0 mt-0.5" />
          <span>{t.concierge.safetyNotice}</span>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.length === 0 && (
            <div className="space-y-2">
              {t.concierge.quickPrompts.map((p) => (
                <button
                  key={p}
                  onClick={() => void sendMessage(p)}
                  className="block w-full text-left px-4 py-2.5 text-xs rounded-lg border border-[#222D2A]/12 dark:border-[#EDEAE2]/12 hover:border-[#164B43] cursor-pointer"
                >
                  {p}
                </button>
              ))}
            </div>
          )}

          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`p-3.5 rounded-xl text-sm leading-relaxed ${
                m.role === 'user'
                  ? 'bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715] ml-8'
                  : 'bg-[#EFEBE1]/70 dark:bg-[#202A27] text-[#222D2A] dark:text-[#EDEAE2] mr-6'
              }`}
            >
              {m.role === 'assistant' && m.mode && (
                <div className="text-[11px] font-medium text-[#6F7D79] dark:text-[#8B9A94] mb-1">
                  {m.mode === 'ai_gemini' ? t.concierge.aiBadge : t.concierge.guidedBadge}
                </div>
              )}
              {m.text}
            </div>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendMessage(input);
          }}
          className="p-4 border-t border-[#222D2A]/10 dark:border-[#EDEAE2]/10 flex gap-2"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t.concierge.placeholder}
            className="flex-1 px-3 py-2 text-sm rounded-lg border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 bg-transparent"
          />
          <button
            type="submit"
            disabled={sending}
            className="px-4 py-2 rounded-lg bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715] cursor-pointer"
            aria-label={t.concierge.send}
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
