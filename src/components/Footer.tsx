import React from 'react';
import { useApp } from '../context/AppContext.tsx';
import { SHARE_STRINGS } from '../i18n/shareStrings.ts';
import { BrandKitTriggerButton } from './BrandKitModal.tsx';
import { PWAInstallButton } from './PwaControls.tsx';
import { ShareButton } from './SocialShareModal.tsx';
import { VivoraAvatar } from './VivoraBrand.tsx';

export const Footer: React.FC = () => {
  const { locale, t, setActiveWorkspace, setConsumerView, setConciergeOpen } = useApp();
  const s = SHARE_STRINGS[locale];

  return (
    <footer className="border-t border-[#222D2A]/10 dark:border-[#EDEAE2]/10 bg-[#EFEBE1]/50 dark:bg-[#141B18] mt-8 pb-20 md:pb-8">
      <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-8 text-sm">
        <div className="space-y-3">
          <div className="flex items-center gap-2.5">
            <VivoraAvatar sizeClass="w-9 h-9" />
            <div className="font-display text-2xl font-semibold tracking-[0.14em] text-[#164B43] dark:text-[#EDEAE2]">
              VIVORA
            </div>
          </div>
          <p className="text-xs text-[#53615D] dark:text-[#B5C1BC] leading-relaxed max-w-[30ch]">
            {t.footer.tagline}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <ShareButton
              compact={false}
              label={s.shareApp}
              payload={{
                kind: 'app',
                title: s.defaultAppTitle,
                description: s.defaultAppDesc,
                image: '/images/vivora_og_thumbnail.jpg',
              }}
            />
            <BrandKitTriggerButton />
            <PWAInstallButton />
          </div>
        </div>

        <div>
          <div className="font-semibold text-[#222D2A] dark:text-[#EDEAE2] mb-3">{t.footer.explore}</div>
          <ul className="space-y-2 text-xs text-[#53615D] dark:text-[#B5C1BC]">
            <li><button onClick={() => { setActiveWorkspace('consumer'); setConsumerView('explore'); }} className="hover:underline cursor-pointer">{t.nav.explore}</button></li>
            <li><button onClick={() => { setActiveWorkspace('consumer'); setConsumerView('shop'); }} className="hover:underline cursor-pointer">{t.nav.shop}</button></li>
            <li><button onClick={() => { setActiveWorkspace('consumer'); setConsumerView('academy'); }} className="hover:underline cursor-pointer">{t.nav.academy}</button></li>
            <li><button onClick={() => { setActiveWorkspace('consumer'); setConsumerView('careers'); }} className="hover:underline cursor-pointer">{t.nav.careers}</button></li>
            <li><button onClick={() => { setActiveWorkspace('consumer'); setConsumerView('membership'); }} className="hover:underline cursor-pointer">{t.nav.membership}</button></li>
            <li><button onClick={() => { setActiveWorkspace('consumer'); setConsumerView('myLife'); }} className="hover:underline cursor-pointer">{t.nav.myLife}</button></li>
          </ul>
        </div>

        <div>
          <div className="font-semibold text-[#222D2A] dark:text-[#EDEAE2] mb-3">{t.footer.ecosystem}</div>
          <ul className="space-y-2 text-xs text-[#53615D] dark:text-[#B5C1BC]">
            <li><button onClick={() => setActiveWorkspace('business')} className="hover:underline cursor-pointer">{t.nav.businessOs}</button></li>
            <li><button onClick={() => setActiveWorkspace('training')} className="hover:underline cursor-pointer">{t.nav.trainingOs}</button></li>
            <li><button onClick={() => setActiveWorkspace('demo')} className="hover:underline cursor-pointer">{t.nav.demoCenter}</button></li>
            <li><button onClick={() => setConciergeOpen(true)} className="hover:underline cursor-pointer">{t.nav.concierge}</button></li>
          </ul>
        </div>

        <div>
          <div className="font-semibold text-[#222D2A] dark:text-[#EDEAE2] mb-3">{t.footer.legal}</div>
          <p className="text-xs text-[#6F7D79] dark:text-[#8B9A94] leading-relaxed">
            {t.footer.disclaimer}
          </p>
        </div>
      </div>
      <div className="max-w-[1440px] mx-auto px-4 md:px-8 pt-6 border-t border-[#222D2A]/8 dark:border-[#EDEAE2]/8 flex flex-col sm:flex-row justify-between gap-2 text-xs text-[#6F7D79] dark:text-[#8B9A94]">
        <span>© {new Date().getFullYear()} VIVORA · {t.brand.tagline}</span>
        <span>{t.brand.syntheticNotice}</span>
      </div>
    </footer>
  );
};
