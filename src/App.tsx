import React from 'react';
import { ToastProvider } from './components/FeedbackToast';
import { MobilePreviewShell } from './components/MobilePreviewShell';
import { MoodModalProvider } from './components/MoodQuickModal';
import { DatabaseProvider, useDatabase } from './db/DatabaseContext';
import { MobileViewportProvider } from './hooks/useMobileViewport';
import { NavigationProvider } from './navigation/NavigationContext';
import { RootNavigator } from './navigation/RootNavigator';

const AppContent: React.FC = () => {
  const { isReady, error } = useDatabase();

  if (!isReady) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 bg-[#0B0E17] text-sm text-[#94A3B8]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#38BDF8]/20 border-t-[#38BDF8]" />
        <span>در حال آماده‌سازی نبض ذهن...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center bg-[#0B0E17] p-6 text-center text-sm text-[#FB7185]">
        <p>{error}</p>
      </div>
    );
  }

  return (
    <NavigationProvider>
      <ToastProvider>
        <MoodModalProvider>
          <RootNavigator />
        </MoodModalProvider>
      </ToastProvider>
    </NavigationProvider>
  );
};

export default function App() {
  return (
    <MobileViewportProvider>
      <DatabaseProvider>
        <MobilePreviewShell>
          <AppContent />
        </MobilePreviewShell>
      </DatabaseProvider>
    </MobileViewportProvider>
  );
}
