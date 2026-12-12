import React from 'react';
import { SmilePlus } from 'lucide-react';
import { useMobileViewport } from '../hooks/useMobileViewport';
import { useMoodModal } from './MoodQuickModal';

export const MoodFab: React.FC = () => {
  const { openMoodModal } = useMoodModal();
  const { isKeyboardOpen } = useMobileViewport();

  return (
    <div
      className={`absolute left-4 z-[60] transition-all duration-200 ease-out ${
        isKeyboardOpen
          ? 'pointer-events-none translate-y-6 opacity-0'
          : 'translate-y-0 opacity-100'
      }`}
      style={{
        bottom: 'var(--floating-fab-bottom)',
      }}
    >
      <button
        type="button"
        onClick={() => openMoodModal(null)}
        aria-label="ثبت سریع روحیه"
        className="flex h-[52px] w-[52px] items-center justify-center rounded-[18px] border border-white/25 bg-gradient-to-b from-[#5EEAD4] via-[#38BDF8] to-[#0EA5E9] text-[#070B14] shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_12px_28px_rgba(56,189,248,0.34)] transition duration-150 active:scale-92 hover:brightness-105 cursor-pointer"
      >
        <SmilePlus size={22} strokeWidth={2.3} />
      </button>
    </div>
  );
};
