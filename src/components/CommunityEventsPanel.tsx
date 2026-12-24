import { Calendar, MapPin, Users } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import { formatDate } from '../i18n/index.ts';
import { V5_STRINGS } from '../i18n/v5Strings.ts';

interface CommunityEventItem {
  id: string;
  eventType: 'workshop' | 'seminar' | 'challenge' | 'wellness_activity' | 'volunteer';
  title: Record<string, string>;
  summary: Record<string, string>;
  city: string;
  startsAt: string;
  capacity: number;
  registeredCount: number;
  isDemoSynthetic: boolean;
}

export const CommunityEventsPanel: React.FC = () => {
  const { locale, apiFetch, pushToast } = useApp();
  const s = V5_STRINGS[locale].community;
  const [events, setEvents] = useState<CommunityEventItem[]>([]);
  const [registeredIds, setRegisteredIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    apiFetch<{ events: CommunityEventItem[] }>('/api/community/events')
      .then((res) => setEvents(res.events || []))
      .catch(() => setEvents([]));
  }, [apiFetch]);

  const handleRegister = (evt: CommunityEventItem) => {
    setRegisteredIds((prev) => {
      const next = new Set(prev);
      next.add(evt.id);
      return next;
    });
    pushToast(`${s.registeredToast}: ${evt.title[locale] || evt.title.en}`, 'success');
  };

  if (events.length === 0) return null;

  return (
    <section className="space-y-3">
      <div>
        <h2 className="font-display text-2xl font-semibold text-[#222D2A] dark:text-[#EDEAE2]">
          {s.title}
        </h2>
        <p className="text-xs text-[#6F7D79] mt-0.5">{s.subtitle}</p>
      </div>
      <div className="grid md:grid-cols-3 gap-3">
        {events.map((evt) => {
          const isJoined = registeredIds.has(evt.id);
          return (
            <article
              key={evt.id}
              className="p-4 rounded-xl bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 flex flex-col justify-between gap-3"
            >
              <div className="space-y-1.5">
                <div className="text-[11px] font-mono uppercase tracking-[0.08em] text-[#164B43] dark:text-[#8EAEA0]">
                  {evt.eventType.replace('_', ' ')}
                </div>
                <h3 className="text-sm font-semibold text-[#222D2A] dark:text-[#EDEAE2]">
                  {evt.title[locale] || evt.title.en}
                </h3>
                <p className="text-xs text-[#53615D] dark:text-[#B5C1BC]">
                  {evt.summary[locale] || evt.summary.en}
                </p>
                <div className="text-[11px] text-[#6F7D79] space-y-1 pt-1">
                  <div className="inline-flex items-center gap-1.5 mr-3">
                    <MapPin className="w-3.5 h-3.5" />
                    {evt.city}
                  </div>
                  <div className="inline-flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    {formatDate(evt.startsAt, locale)}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5" />
                    {evt.registeredCount + (isJoined ? 1 : 0)}/{evt.capacity}
                  </div>
                </div>
              </div>
              <button
                onClick={() => handleRegister(evt)}
                disabled={isJoined}
                className="w-full py-2 rounded-lg text-xs font-semibold border border-[#164B43] text-[#164B43] dark:border-[#8EAEA0] dark:text-[#8EAEA0] disabled:opacity-50 cursor-pointer"
              >
                {isJoined ? s.registered : s.reserveSeat}
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
};
