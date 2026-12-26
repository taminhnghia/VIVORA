import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { AdminWorkspace } from './components/AdminWorkspace.tsx';
import {
  AuthModal,
  BookingModal,
  BookingsView,
  CartDrawer,
  ConciergeDrawer,
} from './components/BookingsAndModals.tsx';
import { BusinessWorkspace } from './components/BusinessWorkspace.tsx';
import { CommandSearchModal } from './components/CommandSearchModal.tsx';
import { ConsumerHome } from './components/ConsumerHome.tsx';
import { DemoCenter } from './components/DemoCenter.tsx';
import { ExploreView, MembershipView, ShopView } from './components/ExploreShopViews.tsx';
import { Footer } from './components/Footer.tsx';
import { Header, MobileBottomNav } from './components/Header.tsx';
import { AcademyView } from './components/AcademyView.tsx';
import { CareersView } from './components/CareersView.tsx';
import { MyLifeView } from './components/MyLifeView.tsx';
import { ProviderProfileModal } from './components/ProviderProfileModal.tsx';
import { OfflineIndicator } from './components/PwaControls.tsx';
import { SocialShareModal } from './components/SocialShareModal.tsx';
import { TrainingOsWorkspace } from './components/TrainingOsWorkspace.tsx';
import { AppProvider, useApp } from './context/AppContext.tsx';

const ToastRack: React.FC = () => {
  const { toasts, dismissToast } = useApp();
  if (toasts.length === 0) return null;
  return (
    <div className="fixed bottom-16 md:bottom-6 right-4 z-[60] space-y-2 max-w-xs w-full pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto px-4 py-3 rounded-lg text-xs font-medium flex items-center justify-between gap-3 border shadow-sm ${
            toast.kind === 'error'
              ? 'bg-[#9B3030] text-white border-[#9B3030]'
              : 'bg-[#164B43] text-[#F8F5ED] border-[#164B43] dark:bg-[#202A27] dark:text-[#EDEAE2] dark:border-[#8EAEA0]/30'
          }`}
        >
          <span>{toast.text}</span>
          <button onClick={() => dismissToast(toast.id)} aria-label="Dismiss" className="cursor-pointer opacity-80 hover:opacity-100">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
};

const AppShell: React.FC = () => {
  const { activeWorkspace, consumerView } = useApp();

  useEffect(() => {
    if ('serviceWorker' in navigator && import.meta.env.PROD) {
      navigator.serviceWorker.register('/sw.js').catch(() => {
        // Silent failure if SW unavailable
      });
    }
  }, []);

  let content: React.ReactNode;
  if (activeWorkspace === 'demo') {
    content = <DemoCenter />;
  } else if (activeWorkspace === 'business') {
    content = <BusinessWorkspace />;
  } else if (activeWorkspace === 'training') {
    content = <TrainingOsWorkspace />;
  } else if (activeWorkspace === 'admin') {
    content = <AdminWorkspace />;
  } else {
    switch (consumerView) {
      case 'explore':
        content = <ExploreView />;
        break;
      case 'shop':
        content = <ShopView />;
        break;
      case 'academy':
        content = <AcademyView />;
        break;
      case 'careers':
        content = <CareersView />;
        break;
      case 'myLife':
      case 'account':
        content = <MyLifeView />;
        break;
      case 'bookings':
        content = <BookingsView />;
        break;
      case 'membership':
        content = <MembershipView />;
        break;
      default:
        content = <ConsumerHome />;
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F5ED] text-[#222D2A] dark:bg-[#111715] dark:text-[#EDEAE2]">
      <Header />
      <main key={`${activeWorkspace}:${consumerView}`} className="flex-1 vivora-enter">
        {content}
      </main>
      <Footer />
      <MobileBottomNav />
      <BookingModal />
      <CartDrawer />
      <AuthModal />
      <ConciergeDrawer />
      <CommandSearchModal />
      <ProviderProfileModal />
      <SocialShareModal />
      <OfflineIndicator />
      <ToastRack />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
