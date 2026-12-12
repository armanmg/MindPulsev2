import React, { useEffect, useState } from 'react';
import {
  BatteryCharging,
  Keyboard,
  Maximize2,
  Navigation,
  Smartphone,
  Wifi,
} from 'lucide-react';
import { useMobileViewport } from '../hooks/useMobileViewport';
import { toPersianDigits } from '../utils/jalali';

interface MobilePreviewShellProps {
  children: React.ReactNode;
}

function formatClock(d: Date): string {
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return toPersianDigits(`${hh}:${mm}`);
}

export const MobilePreviewShell: React.FC<MobilePreviewShellProps> = ({
  children,
}) => {
  const {
    isMobileLayout,
    simSamsungNav,
    setSimSamsungNav,
    simKeyboard,
    setSimKeyboard,
  } = useMobileViewport();

  const [framedMode, setFramedMode] = useState(true);
  const [clock, setClock] = useState(() => formatClock(new Date()));

  useEffect(() => {
    const id = setInterval(() => setClock(formatClock(new Date())), 30000);
    return () => clearInterval(id);
  }, []);

  // On real mobile phones / narrow screens (< 540px), render 100% native edge-to-edge full screen
  if (isMobileLayout) {
    return (
      <div
        className="relative flex w-full flex-col overflow-hidden bg-[#0B0E17]"
        style={{
          height: 'var(--app-height, 100dvh)',
          paddingTop: 'env(safe-area-inset-top, 0px)',
        }}
      >
        {children}
      </div>
    );
  }

  // Desktop wide mode
  if (!framedMode) {
    return (
      <div
        className="relative flex w-full flex-col overflow-hidden bg-[#070910]"
        style={{ height: 'var(--app-height, 100dvh)' }}
      >
        <div className="fixed top-3.5 left-4 z-[100]">
          <button
            type="button"
            onClick={() => setFramedMode(true)}
            className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#121726]/92 px-3 py-2 text-xs font-medium text-[#E2E8F0] shadow-lg backdrop-blur-xl transition hover:border-[#38BDF8]/40 cursor-pointer"
          >
            <Smartphone size={14} className="text-[#38BDF8]" />
            <span>نمای موبایل</span>
          </button>
        </div>
        <div className="mx-auto flex h-full w-full max-w-[560px] flex-col overflow-hidden border-x border-white/[0.06] bg-[#0B0E17]">
          {children}
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-dvh w-full flex-col items-center justify-center overflow-hidden bg-[#05070D] px-4 py-3">
      {/* Minimal Studio Toolbar */}
      <div className="mb-3 flex w-full max-w-[420px] items-center justify-between gap-2">
        <span className="text-sm font-bold tracking-tight text-[#F8FAFC] whitespace-nowrap">
          نبض ذهن
        </span>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSimSamsungNav(!simSamsungNav)}
            className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-medium whitespace-nowrap transition cursor-pointer ${
              simSamsungNav
                ? 'border-[#38BDF8]/50 bg-[#38BDF8]/15 text-[#38BDF8]'
                : 'border-white/[0.08] bg-[#121726] text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
          >
            <Navigation size={12} />
            <span>۳ دکمه سامسونگ</span>
          </button>

          <button
            type="button"
            onClick={() => setSimKeyboard(!simKeyboard)}
            className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-medium whitespace-nowrap transition cursor-pointer ${
              simKeyboard
                ? 'border-[#FBBF24]/50 bg-[#FBBF24]/15 text-[#FBBF24]'
                : 'border-white/[0.08] bg-[#121726] text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
          >
            <Keyboard size={12} />
            <span>کیبورد</span>
          </button>

          <button
            type="button"
            onClick={() => setFramedMode(false)}
            aria-label="نمای گسترده"
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/[0.08] bg-[#121726] text-[#94A3B8] transition hover:border-[#38BDF8]/40 hover:text-[#38BDF8] cursor-pointer"
          >
            <Maximize2 size={13} />
          </button>
        </div>
      </div>

      {/* Sleek 2026 Titanium-Bezel Mobile Shell */}
      <div
        className="relative flex w-full max-w-[412px] flex-col overflow-hidden rounded-[40px] border-[5px] border-[#1E2538] bg-[#0B0E17] shadow-[0_28px_80px_rgba(0,0,0,0.75)] ring-1 ring-white/[0.08]"
        style={{ height: 'min(calc(100dvh - 78px), 844px)' }}
      >
        {/* Minimal Status Bar */}
        <div className="flex h-[32px] shrink-0 items-center justify-between bg-[#0B0E17] px-6">
          <span className="text-[11px] font-medium text-[#94A3B8] tabular-nums">
            {clock}
          </span>
          <div className="h-2.5 w-2.5 rounded-full bg-[#04060B] ring-1 ring-white/[0.06]" />
          <div className="flex items-center gap-1.5 text-[#94A3B8]">
            <Wifi size={12} />
            <BatteryCharging size={14} className="text-[#34D399]" />
          </div>
        </div>

        {/* App Viewport */}
        <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden bg-[#0B0E17]">
          {children}

          {/* Simulated Samsung 3-Button System Navigation Bar Overlay */}
          {simSamsungNav && !simKeyboard && (
            <div
              dir="ltr"
              className="pointer-events-auto absolute inset-x-0 bottom-0 z-[120] flex h-[48px] items-center justify-around border-t border-white/10 bg-[#05070E]/92 backdrop-blur-md"
            >
              <div className="flex items-center gap-1 opacity-75">
                <span className="h-3.5 w-[2px] rounded-full bg-white" />
                <span className="h-3.5 w-[2px] rounded-full bg-white" />
                <span className="h-3.5 w-[2px] rounded-full bg-white" />
              </div>
              <div className="h-4 w-4 rounded-[5px] border-2 border-white/80" />
              <div className="h-3 w-3 rotate-45 border-b-2 border-l-2 border-white/80" />
            </div>
          )}
        </div>

        {/* Simulated Mobile Keyboard Panel */}
        {simKeyboard && (
          <div className="shrink-0 border-t border-white/10 bg-[#0D111C] px-3 py-2.5">
            <div className="mb-2 flex items-center justify-between px-1 text-[11px] text-[#94A3B8]">
              <span>کیبورد فارسی</span>
              <button
                type="button"
                onClick={() => setSimKeyboard(false)}
                className="rounded-lg bg-white/[0.08] px-2.5 py-0.5 text-[10px] font-medium text-[#38BDF8] cursor-pointer"
              >
                بستن
              </button>
            </div>
            <div className="grid grid-cols-10 gap-1 text-center text-xs text-[#E2E8F0]">
              {['ض', 'ص', 'ث', 'ق', 'ف', 'غ', 'ع', 'ه', 'خ', 'ح'].map((k) => (
                <div key={k} className="rounded-lg bg-[#1A2236] py-2">
                  {k}
                </div>
              ))}
              {['ش', 'س', 'ی', 'ب', 'ل', 'ا', 'ت', 'ن', 'م', 'ک'].map((k) => (
                <div key={k} className="rounded-lg bg-[#1A2236] py-2">
                  {k}
                </div>
              ))}
              {['ظ', 'ط', 'ز', 'ر', 'ذ', 'د', 'پ', 'و', 'چ', '⌫'].map((k) => (
                <div key={k} className="rounded-lg bg-[#1A2236] py-2">
                  {k}
                </div>
              ))}
            </div>
            <div className="mt-1.5 flex gap-1.5 text-xs text-[#94A3B8]">
              <div className="w-16 rounded-lg bg-[#141A2A] py-2 text-center">۱۲۳</div>
              <div className="flex-1 rounded-lg bg-[#1A2236] py-2 text-center">فاصله</div>
              <div className="w-16 rounded-lg bg-[#38BDF8]/20 py-2 text-center font-semibold text-[#38BDF8]">
                تأیید
              </div>
            </div>
          </div>
        )}

        {!simSamsungNav && !simKeyboard && (
          <div className="flex h-[16px] shrink-0 items-center justify-center bg-[#0B0E17]">
            <div className="h-1 w-[112px] rounded-full bg-white/20" />
          </div>
        )}
      </div>
    </div>
  );
};
