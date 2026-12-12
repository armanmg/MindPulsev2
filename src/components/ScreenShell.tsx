import React from 'react';
import { ArrowRight } from 'lucide-react';
import { useMobileViewport } from '../hooks/useMobileViewport';

interface ScreenShellProps {
  title?: string;
  subtitle?: string;
  icon?: React.ReactNode;
  onBack?: () => void;
  leftAction?: React.ReactNode;
  hasFloatingTabBar?: boolean;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export const ScreenShell: React.FC<ScreenShellProps> = ({
  title,
  subtitle,
  icon,
  onBack,
  leftAction,
  hasFloatingTabBar = false,
  children,
  footer,
}) => {
  const { isKeyboardOpen } = useMobileViewport();

  return (
    <div className="mp-canvas flex min-h-0 flex-1 flex-col">
      {(title || onBack || leftAction) && (
        <header className="flex min-h-[58px] shrink-0 items-center justify-between gap-2.5 border-b border-white/[0.055] bg-[#0B0E17]/82 px-4 py-2.5 backdrop-blur-xl">
          <div className="flex min-w-0 items-center gap-2.5">
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                aria-label="بازگشت"
                className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full border border-white/[0.08] bg-[#121726] text-[#E2E8F0] transition duration-150 active:scale-95 hover:border-[#38BDF8]/35 hover:text-[#38BDF8] cursor-pointer"
              >
                <ArrowRight size={18} />
              </button>
            )}
            {icon && <div className="shrink-0">{icon}</div>}
            {title && (
              <div className="min-w-0">
                <h1 className="truncate text-[17px] font-bold leading-snug tracking-tight text-[#F8FAFC]">
                  {title}
                </h1>
                {subtitle && (
                  <p className="truncate text-[11px] text-[#94A3B8]">
                    {subtitle}
                  </p>
                )}
              </div>
            )}
          </div>
          {leftAction && <div className="shrink-0">{leftAction}</div>}
        </header>
      )}

      <div
        className="mp-scroll flex-1 min-h-0 px-4 pt-4"
        style={{
          paddingBottom: isKeyboardOpen
            ? '116px'
            : hasFloatingTabBar
            ? 'var(--screen-bottom-pad)'
            : 'calc(var(--safe-bottom-inset) + 28px)',
        }}
      >
        <div className="flex flex-col gap-4">{children}</div>
      </div>

      {footer && (
        <div
          className="shrink-0 border-t border-white/[0.065] bg-[#0E1320]/92 px-4 pt-3 backdrop-blur-xl"
          style={{
            paddingBottom: isKeyboardOpen
              ? '12px'
              : 'calc(var(--safe-bottom-inset) + 12px)',
          }}
        >
          {footer}
        </div>
      )}
    </div>
  );
};
