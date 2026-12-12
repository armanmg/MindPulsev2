import React from 'react';
import { CalendarCheck2, Compass, Eye, Home, Zap } from 'lucide-react';
import { useDatabase } from '../db/DatabaseContext';
import { useMobileViewport } from '../hooks/useMobileViewport';
import { useNavigation } from '../navigation/NavigationContext';
import { MainTabKey } from '../navigation/types';
import { toPersianDigits } from '../utils/jalali';

const TABS: {
  key: MainTabKey;
  label: string;
  Icon: React.FC<{ size?: number; strokeWidth?: number }>;
}[] = [
  { key: 'Home', label: 'خانه', Icon: Home },
  { key: 'Audit', label: 'پایش', Icon: Eye },
  { key: 'Tools', label: 'ابزارها', Icon: Zap },
  { key: 'Polaris', label: 'پولاریس', Icon: Compass },
  { key: 'Planning', label: 'برنامه', Icon: CalendarCheck2 },
];

export const FloatingTabBar: React.FC = () => {
  const { activeTab, setActiveTab } = useNavigation();
  const { isKeyboardOpen } = useMobileViewport();
  const { decisionAudits } = useDatabase();

  const pendingCount = decisionAudits.filter((a) => a.is_reviewed === 0).length;

  return (
    <nav
      aria-label="منوی اصلی"
      className={`absolute inset-x-3.5 z-[70] grid h-[62px] grid-cols-5 items-center rounded-[24px] border border-white/[0.1] bg-[#0F1422]/88 px-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_16px_42px_rgba(0,0,0,0.6)] backdrop-blur-2xl transition-all duration-200 ease-out ${
        isKeyboardOpen
          ? 'pointer-events-none translate-y-8 opacity-0'
          : 'translate-y-0 opacity-100'
      }`}
      style={{
        bottom: 'var(--floating-tab-bottom)',
      }}
    >
      {TABS.map(({ key, label, Icon }) => {
        const focused = activeTab === key;
        return (
          <button
            key={key}
            type="button"
            onClick={() => setActiveTab(key)}
            aria-label={label}
            aria-current={focused ? 'page' : undefined}
            className="flex h-full min-h-[48px] flex-col items-center justify-center transition-transform duration-150 active:scale-95 cursor-pointer"
          >
            <div
              className={`relative flex h-[44px] w-full max-w-[60px] flex-col items-center justify-center gap-0.5 rounded-[16px] transition-colors duration-150 ${
                focused
                  ? 'bg-[#38BDF8]/15 text-[#38BDF8]'
                  : 'text-[#64748B] hover:text-[#CBD5E1]'
              }`}
            >
              <Icon size={19} strokeWidth={focused ? 2.3 : 1.85} />
              <span
                className={`text-[10px] leading-none whitespace-nowrap ${
                  focused ? 'font-bold' : 'font-medium'
                }`}
              >
                {label}
              </span>
              {key === 'Audit' && pendingCount > 0 && (
                <span className="absolute -top-0.5 right-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#FBBF24] px-1 text-[9px] font-bold text-[#090D16] tabular-nums">
                  {toPersianDigits(pendingCount)}
                </span>
              )}
            </div>
          </button>
        );
      })}
    </nav>
  );
};
