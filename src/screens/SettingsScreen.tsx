import React from 'react';
import {
  Bell,
  ChevronLeft,
  Compass,
  Database,
  Download,
  ListChecks,
  MessageSquareQuote,
  Settings,
  Smartphone,
} from 'lucide-react';
import { Card } from '../components/Card';
import { ScreenShell } from '../components/ScreenShell';
import { useDatabase } from '../db/DatabaseContext';
import {
  NavBarClearanceMode,
  useMobileViewport,
} from '../hooks/useMobileViewport';
import { useNavigation } from '../navigation/NavigationContext';
import { toPersianDigits } from '../utils/jalali';

const NAV_MODES: { key: NavBarClearanceMode; label: string; hint: string }[] = [
  { key: 'auto', label: 'خودکار', hint: 'اندروید و سامسونگ' },
  { key: 'samsung_buttons', label: '۳ دکمه سامسونگ', hint: 'فاصله ایمن بالاتر' },
  { key: 'gesture', label: 'ژست حرکتی', hint: 'حاشیه فشرده' },
];

export const SettingsScreen: React.FC = () => {
  const { goBack, navigate } = useNavigation();
  const { diagnostics, settings, routines, clicheResponses, polarisTemplates } =
    useDatabase();
  const { navBarMode, setNavBarMode } = useMobileViewport();

  const notifMasterOn = settings.notifications_enabled !== 'false';

  const items = [
    {
      title: 'مدیریت پاسخ‌های کلیشه‌ای',
      desc: `${toPersianDigits(clicheResponses.length)} جمله حمایتی برای ۴ حالت روحی`,
      icon: <MessageSquareQuote size={18} className="text-[#38BDF8]" />,
      accentBg: 'bg-[#38BDF8]/10',
      onPress: () => navigate({ name: 'ClicheManager' }),
    },
    {
      title: 'نوتیفیکیشن‌های یادآور',
      desc: notifMasterOn ? 'یادآورهای روزانه فعال هستند' : 'همه یادآورها غیرفعال هستند',
      icon: <Bell size={18} className="text-[#FBBF24]" />,
      accentBg: 'bg-[#FBBF24]/10',
      onPress: () => navigate({ name: 'NotificationSettings' }),
    },
    {
      title: 'مدیریت فیلدهای پولاریس',
      desc: `${toPersianDigits(polarisTemplates.length)} سوال فعال برای صبح و شب`,
      icon: <Compass size={18} className="text-[#38BDF8]" />,
      accentBg: 'bg-[#38BDF8]/10',
      onPress: () => navigate({ name: 'PolarisFieldsManager' }),
    },
    {
      title: 'روتین‌های من (صبح و شب)',
      desc: `${toPersianDigits(routines.length)} آیتم روتین تعریف‌شده`,
      icon: <ListChecks size={18} className="text-[#34D399]" />,
      accentBg: 'bg-[#34D399]/10',
      onPress: () => navigate({ name: 'RoutineManager' }),
    },
    {
      title: 'پشتیبان‌گیری و بازیابی (JSON)',
      desc: 'خروجی کامل و ایمپورت ایمن فایل‌های نسخه قدیمی و جدید',
      icon: <Download size={18} className="text-[#FB7185]" />,
      accentBg: 'bg-[#FB7185]/10',
      onPress: () => navigate({ name: 'Backup' }),
    },
  ];

  return (
    <ScreenShell
      title="تنظیمات"
      icon={<Settings size={19} className="text-[#38BDF8]" />}
      onBack={goBack}
    >
      {/* Mobile Bottom Nav Bar Clearance Mode (Samsung 3-button fix control) */}
      <Card variant="highlight" className="flex flex-col gap-3">
        <div className="flex items-start gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] bg-[#38BDF8]/12 text-[#38BDF8]">
            <Smartphone size={18} />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[#F8FAFC]">
              نوار ناوبری پایین (گوشی‌های سامسونگ)
            </h2>
            <p className="mt-0.5 text-[11px] leading-5 text-[#94A3B8]">
              تنظیم ارتفاع منوی شناور تا هیچ‌وقت زیر ۳ دکمه پایین صفحه نرود
            </p>
          </div>
        </div>
        <div className="mp-segmented grid grid-cols-3">
          {NAV_MODES.map((m) => {
            const active = navBarMode === m.key;
            return (
              <button
                key={m.key}
                type="button"
                onClick={() => setNavBarMode(m.key)}
                className={`flex flex-col items-center justify-center rounded-[12px] px-1.5 py-2 text-center transition cursor-pointer ${
                  active
                    ? 'bg-[#38BDF8]/15 text-[#38BDF8] ring-1 ring-[#38BDF8]/35'
                    : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                <span className="text-[11px] font-bold">{m.label}</span>
                <span className="mt-0.5 text-[9px] opacity-75">{m.hint}</span>
              </button>
            );
          })}
        </div>
      </Card>

      {/* Main Grouped Settings List */}
      <div className="divide-y divide-white/[0.06] overflow-hidden rounded-[22px] border border-white/[0.07] bg-[#121726]">
        {items.map((item) => (
          <button
            key={item.title}
            type="button"
            onClick={item.onPress}
            className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-right transition hover:bg-white/[0.03] active:bg-white/[0.05] cursor-pointer"
          >
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[13px] ${item.accentBg}`}
              >
                {item.icon}
              </div>
              <div className="min-w-0">
                <div className="text-[13px] font-bold text-[#F8FAFC]">
                  {item.title}
                </div>
                <div className="mt-0.5 text-[11px] text-[#94A3B8]">{item.desc}</div>
              </div>
            </div>
            <ChevronLeft size={17} className="shrink-0 text-[#64748B]" />
          </button>
        ))}
      </div>

      {/* Local Database Inspector */}
      {diagnostics && (
        <Card className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Database size={16} className="text-[#34D399]" />
              <h3 className="text-sm font-bold text-[#F8FAFC]">
                وضعیت دیتابیس لوکال
              </h3>
            </div>
            <span className="tnum text-[11px] font-semibold text-[#38BDF8]">
              {toPersianDigits(diagnostics.totalTables)} جدول فعال
            </span>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {diagnostics.tables.map((tbl) => (
              <div
                key={tbl.name}
                className="flex items-center justify-between rounded-[11px] bg-[#0D111D] px-2.5 py-2 text-[11px]"
              >
                <span className="truncate text-[#94A3B8]">{tbl.persianTitle}</span>
                <span className="tnum font-bold text-[#38BDF8]">
                  {toPersianDigits(tbl.count)}
                </span>
              </div>
            ))}
          </div>
        </Card>
      )}
    </ScreenShell>
  );
};
