import { Calendar, Camera, Download, Lock, ShieldCheck, Trash2 } from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import { V5_STRINGS } from '../i18n/v5Strings.ts';

interface JournalNote {
  id: string;
  date: string;
  hydration: string;
  routine: string;
}

const LOCAL_STORAGE_KEY = 'vivora_skin_journal_on_device';

/**
 * VIVORA Beauty Studio & Skin Insight (Feature-Gated AR + Private Skin Journal).
 * Persists via /api/mylife/skin-journal when authenticated, OR strictly on-device when opted in.
 * Zero synthetic entries in Official accounts, zero attractiveness scores, zero diagnoses.
 */
export const MirrorSkinPanel: React.FC = () => {
  const { locale, user, apiFetch, pushToast } = useApp();
  const s = V5_STRINGS[locale].mirror;
  const [consentOnDevice, setConsentOnDevice] = useState(false);
  const [onDeviceOnly, setOnDeviceOnly] = useState(false);
  const [hydration, setHydration] = useState('');
  const [routine, setRoutine] = useState('');
  const [entries, setEntries] = useState<JournalNote[]>([]);

  const loadEntries = useCallback(async () => {
    if (onDeviceOnly || !user) {
      try {
        const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
        setEntries(raw ? JSON.parse(raw) : []);
      } catch {
        setEntries([]);
      }
      return;
    }
    try {
      const res = await apiFetch<{ entries: JournalNote[] }>('/api/mylife/skin-journal');
      setEntries(res.entries || []);
    } catch {
      setEntries([]);
    }
  }, [apiFetch, onDeviceOnly, user]);

  useEffect(() => {
    void loadEntries();
  }, [loadEntries]);

  const handleSaveEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hydration.trim() || !routine.trim()) return;

    if (onDeviceOnly || !user) {
      const entry: JournalNote = {
        id: `local_${Date.now()}`,
        date: new Date().toISOString().slice(0, 10),
        hydration: hydration.trim(),
        routine: routine.trim(),
      };
      const next = [entry, ...entries];
      setEntries(next);
      window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(next));
      setHydration('');
      setRoutine('');
      pushToast(s.savedToast, 'success');
      return;
    }

    const res = await apiFetch<{ entry: JournalNote }>('/api/mylife/skin-journal', {
      method: 'POST',
      body: JSON.stringify({ hydration: hydration.trim(), routine: routine.trim() }),
    });
    setEntries((prev) => [res.entry, ...prev]);
    setHydration('');
    setRoutine('');
    pushToast(s.savedToast, 'success');
  };

  const handleDeleteEntry = async (id: string) => {
    if (onDeviceOnly || !user || id.startsWith('local_')) {
      const next = entries.filter((e) => e.id !== id);
      setEntries(next);
      window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(next));
      pushToast(s.deletedToast, 'info');
      return;
    }
    await apiFetch(`/api/mylife/skin-journal/${id}`, { method: 'DELETE' });
    setEntries((prev) => prev.filter((e) => e.id !== id));
    pushToast(s.deletedToast, 'info');
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), entries }, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'vivora-skin-journal.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-xl bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#222D2A] dark:text-[#EDEAE2]">
              {s.title}
            </h2>
            <p className="text-xs text-[#53615D] dark:text-[#B5C1BC] mt-1">{s.subtitle}</p>
          </div>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#F8F5ED] dark:bg-[#111715] border border-[#222D2A]/10 text-[11px] font-mono text-[#164B43] dark:text-[#8EAEA0] shrink-0">
            <Lock className="w-3 h-3" />
            {s.privateBadge}
          </span>
        </div>

        <label className="flex items-start gap-2.5 p-3 rounded-lg bg-[#F8F5ED] dark:bg-[#111715] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 text-xs cursor-pointer">
          <input
            type="checkbox"
            checked={consentOnDevice}
            onChange={(e) => setConsentOnDevice(e.target.checked)}
            className="mt-0.5 accent-[#164B43]"
          />
          <span>
            <strong className="text-[#222D2A] dark:text-[#EDEAE2]">{s.consentTitle}</strong> {s.consentBody}
          </span>
        </label>

        <label className="flex items-center gap-2 text-xs text-[#53615D] dark:text-[#B5C1BC] cursor-pointer">
          <input
            type="checkbox"
            checked={onDeviceOnly}
            onChange={(e) => setOnDeviceOnly(e.target.checked)}
            className="accent-[#164B43]"
          />
          <span>{s.onDeviceToggle}</span>
        </label>

        <div className="grid sm:grid-cols-3 gap-2.5 text-xs">
          {[
            { title: s.makeupTitle, state: s.stateGated, note: s.noteMakeup, ok: false },
            { title: s.hairTitle, state: s.stateGated, note: s.noteHair, ok: false },
            { title: s.journalTitle, state: s.stateAvailable, note: s.noteJournal, ok: true },
          ].map((item) => (
            <div
              key={item.title}
              className="p-3 rounded-lg border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 bg-[#FFFFFF] dark:bg-[#18201E]"
            >
              <div className="flex items-center justify-between gap-2">
                <Camera className="w-4 h-4 text-[#164B43] dark:text-[#8EAEA0]" />
                <span className={`font-mono text-[10px] ${item.ok ? 'text-[#164B43] dark:text-[#8EAEA0]' : 'text-[#8E6528] dark:text-[#D8B784]'}`}>
                  {item.state}
                </span>
              </div>
              <div className="font-semibold mt-1.5 text-[#222D2A] dark:text-[#EDEAE2]">{item.title}</div>
              <div className="text-[#6F7D79] mt-0.5">{item.note}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="p-4 rounded-xl bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold inline-flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#164B43] dark:text-[#8EAEA0]" />
            {s.journalHeading}
          </h3>
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 text-[11px] font-medium cursor-pointer"
          >
            <Download className="w-3 h-3" />
            {s.exportBtn}
          </button>
        </div>

        <form onSubmit={(e) => void handleSaveEntry(e)} className="grid sm:grid-cols-2 gap-2.5">
          <input
            value={hydration}
            onChange={(e) => setHydration(e.target.value)}
            placeholder={s.hydrationPlaceholder}
            className="px-3 py-2 text-xs rounded-lg border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 bg-[#F8F5ED] dark:bg-[#111715]"
          />
          <input
            value={routine}
            onChange={(e) => setRoutine(e.target.value)}
            placeholder={s.routinePlaceholder}
            className="px-3 py-2 text-xs rounded-lg border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 bg-[#F8F5ED] dark:bg-[#111715]"
          />
          <button
            type="submit"
            disabled={!consentOnDevice}
            className="sm:col-span-2 py-2 rounded-lg text-xs font-semibold bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715] disabled:opacity-40 cursor-pointer"
          >
            {consentOnDevice ? s.saveEntry : s.consentRequiredBtn}
          </button>
        </form>

        <div className="divide-y divide-[#222D2A]/6 dark:divide-[#EDEAE2]/6">
          {entries.length === 0 ? (
            <div className="py-4 text-xs text-[#6F7D79] text-center">{s.emptyJournal}</div>
          ) : (
            entries.map((entry) => (
              <div key={entry.id} className="py-2.5 text-xs flex items-start justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="font-mono text-[#6F7D79] inline-flex items-center gap-1.5">
                    <Calendar className="w-3 h-3" />
                    {entry.date}
                  </div>
                  <div className="text-[#222D2A] dark:text-[#EDEAE2]">{entry.hydration}</div>
                  <div className="text-[#53615D] dark:text-[#B5C1BC]">{entry.routine}</div>
                </div>
                <button
                  onClick={() => void handleDeleteEntry(entry.id)}
                  aria-label={s.deleteBtn}
                  className="p-1.5 text-[#9B3030] hover:bg-[#9B3030]/10 rounded cursor-pointer shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
