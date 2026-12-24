import { Calendar, Camera, Lock, ShieldCheck } from 'lucide-react';
import React, { useState } from 'react';
import { useApp } from '../context/AppContext.tsx';

interface JournalNote {
  id: string;
  date: string;
  hydration: string;
  routine: string;
}

/**
 * VIVORA Mirror & Skin Insight Foundation (Feature-Gated).
 * Strictly honors user consent, on-device-only framing, zero attractiveness scores,
 * zero medical diagnoses, and zero fabricated AR camera simulations.
 */
export const MirrorSkinPanel: React.FC = () => {
  const { pushToast } = useApp();
  const [consentOnDevice, setConsentOnDevice] = useState(false);
  const [hydration, setHydration] = useState('');
  const [routine, setRoutine] = useState('');
  const [entries, setEntries] = useState<JournalNote[]>([
    {
      id: 'sj_1',
      date: new Date().toISOString().slice(0, 10),
      hydration: 'Balanced after gentle cleanser and ceramic moisturizer',
      routine: 'AM: Gentle wash · Hydrating serum · SPF 50',
    },
  ]);

  const handleSaveEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hydration.trim() && !routine.trim()) return;
    setEntries((prev) => [
      {
        id: `sj_${Date.now()}`,
        date: new Date().toISOString().slice(0, 10),
        hydration: hydration.trim() || 'Recorded',
        routine: routine.trim() || 'Standard routine',
      },
      ...prev,
    ]);
    setHydration('');
    setRoutine('');
    pushToast('Saved privately in your local skincare journal.', 'success');
  };

  return (
    <div className="space-y-6">
      <div className="p-5 rounded-xl bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#222D2A] dark:text-[#EDEAE2]">
              VIVORA Mirror & Skin Insight
            </h2>
            <p className="text-xs text-[#53615D] dark:text-[#B5C1BC] mt-1">
              Feature-gated foundation for personal skincare journaling and routine tracking. No medical diagnosis, no attractiveness scores, and no fabricated AR try-on.
            </p>
          </div>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#F8F5ED] dark:bg-[#111715] border border-[#222D2A]/10 text-[11px] font-mono text-[#164B43] dark:text-[#8EAEA0] shrink-0">
            <Lock className="w-3 h-3" />
            Private by Default
          </span>
        </div>

        <label className="flex items-start gap-2.5 p-3.5 rounded-lg bg-[#F8F5ED] dark:bg-[#111715] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 text-xs cursor-pointer">
          <input
            type="checkbox"
            checked={consentOnDevice}
            onChange={(e) => setConsentOnDevice(e.target.checked)}
            className="mt-0.5 accent-[#164B43]"
          />
          <span>
            <strong className="text-[#222D2A] dark:text-[#EDEAE2]">Explicit On-Device Processing Consent:</strong> I acknowledge virtual makeup/hairstyle preview requires a compatible AR engine (currently feature-gated), and any personal image or skincare note stays strictly private under my control.
          </span>
        </label>

        <div className="grid sm:grid-cols-3 gap-3 text-xs">
          {[
            { title: 'Virtual Makeup Try-On', state: 'Feature-Gated', note: 'Awaiting licensed WebAR SDK' },
            { title: 'Hairstyle & Color Preview', state: 'Feature-Gated', note: 'On-device segmentation required' },
            { title: 'Skincare Journal', state: 'Available', note: 'Private local routine log below' },
          ].map((item) => (
            <div
              key={item.title}
              className="p-3.5 rounded-lg border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 bg-[#FFFFFF] dark:bg-[#18201E]"
            >
              <div className="flex items-center justify-between gap-2">
                <Camera className="w-4 h-4 text-[#164B43] dark:text-[#8EAEA0]" />
                <span className={`font-mono text-[10px] ${item.state === 'Available' ? 'text-[#164B43] dark:text-[#8EAEA0]' : 'text-[#8E6528] dark:text-[#D8B784]'}`}>
                  {item.state}
                </span>
              </div>
              <div className="font-semibold mt-2 text-[#222D2A] dark:text-[#EDEAE2]">{item.title}</div>
              <div className="text-[#6F7D79] mt-0.5">{item.note}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="p-5 rounded-xl bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 space-y-4">
        <h3 className="text-sm font-semibold inline-flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#164B43] dark:text-[#8EAEA0]" />
          Personal Skincare Journal
        </h3>
        <form onSubmit={handleSaveEntry} className="grid sm:grid-cols-2 gap-3">
          <input
            value={hydration}
            onChange={(e) => setHydration(e.target.value)}
            placeholder="Skin comfort / hydration observation..."
            className="px-3 py-2 text-xs rounded-lg border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 bg-[#F8F5ED] dark:bg-[#111715]"
          />
          <input
            value={routine}
            onChange={(e) => setRoutine(e.target.value)}
            placeholder="Products / routine steps applied..."
            className="px-3 py-2 text-xs rounded-lg border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 bg-[#F8F5ED] dark:bg-[#111715]"
          />
          <button
            type="submit"
            disabled={!consentOnDevice}
            className="sm:col-span-2 py-2 rounded-lg text-xs font-semibold bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715] disabled:opacity-40 cursor-pointer"
          >
            {consentOnDevice ? 'Save Private Journal Entry' : 'Check Consent Above to Log Entry'}
          </button>
        </form>

        <div className="divide-y divide-[#222D2A]/6 dark:divide-[#EDEAE2]/6">
          {entries.map((entry) => (
            <div key={entry.id} className="py-3 text-xs space-y-1">
              <div className="font-mono text-[#6F7D79] inline-flex items-center gap-1.5">
                <Calendar className="w-3 h-3" />
                {entry.date}
              </div>
              <div className="text-[#222D2A] dark:text-[#EDEAE2]">{entry.hydration}</div>
              <div className="text-[#53615D] dark:text-[#B5C1BC]">{entry.routine}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
