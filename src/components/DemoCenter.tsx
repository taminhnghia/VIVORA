import { ArrowRight, RotateCcw } from 'lucide-react';
import React, { useState } from 'react';
import { useApp } from '../context/AppContext.tsx';

const DEMO_PERSONA_KEYS = [
  'consumer',
  'business_owner',
  'branch_manager',
  'receptionist',
  'marketing',
  'professional',
  'supplier',
  'affiliate',
  'platform_admin',
] as const;

export const DemoCenter: React.FC = () => {
  const { t, enterDemoPersona, resetDemoSession, user, publicData } = useApp();
  const [loadingKey, setLoadingKey] = useState<string | null>(null);
  const [resetting, setResetting] = useState(false);

  if (publicData && !publicData.demoLoginEnabled) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-semibold">{t.demo.title}</h1>
        <p className="text-sm text-[#53615D] mt-3">{t.admin.envWarning}</p>
      </div>
    );
  }

  const handleEnter = async (persona: string) => {
    setLoadingKey(persona);
    try {
      await enterDemoPersona(persona);
    } finally {
      setLoadingKey(null);
    }
  };

  const handleReset = async () => {
    setResetting(true);
    try {
      await resetDemoSession();
    } finally {
      setResetting(false);
    }
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-12 space-y-10 pb-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-semibold text-[#222D2A] dark:text-[#EDEAE2]">
            {t.demo.title}
          </h1>
          <p className="text-sm text-[#53615D] dark:text-[#B5C1BC] mt-2 max-w-[65ch]">
            {t.demo.subtitle}
          </p>
          <p className="text-xs text-[#6F7D79] dark:text-[#8B9A94] mt-1">{t.demo.isolatedNote}</p>
          <p className="text-xs text-[#9B6418] dark:text-[#E3BA78] mt-1 font-medium">{t.academy.demoInvalidNotice}</p>
        </div>

        {user && (
          <button
            onClick={() => void handleReset()}
            disabled={resetting}
            className="px-4 py-2.5 text-xs font-semibold rounded-lg border border-[#222D2A]/20 dark:border-[#EDEAE2]/20 flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {resetting ? t.common.loading : t.demo.resetWorkspace}
          </button>
        )}
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {DEMO_PERSONA_KEYS.map((key) => {
          const info = t.demo.personas[key];
          return (
            <div
              key={key}
              className="p-6 bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-xl flex flex-col justify-between gap-5"
            >
              <div>
                <h2 className="text-base font-semibold text-[#222D2A] dark:text-[#EDEAE2]">{info.label}</h2>
                <p className="text-sm text-[#53615D] dark:text-[#B5C1BC] mt-2 leading-relaxed">{info.desc}</p>
              </div>
              <button
                onClick={() => void handleEnter(key)}
                disabled={loadingKey === key}
                className="w-full py-2.5 px-4 rounded-lg bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715] text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <span>{loadingKey === key ? t.common.loading : t.demo.enterAs}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
