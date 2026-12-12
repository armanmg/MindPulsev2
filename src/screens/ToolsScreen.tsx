import React from 'react';
import {
  ArrowLeft,
  History,
  Layers,
  List,
  Plus,
  RefreshCw,
  Scale,
  Zap,
} from 'lucide-react';
import { Card } from '../components/Card';
import { ScreenShell } from '../components/ScreenShell';
import { useDatabase } from '../db/DatabaseContext';
import { useNavigation } from '../navigation/NavigationContext';
import { toPersianDigits } from '../utils/jalali';

export const ToolsScreen: React.FC = () => {
  const { navigate } = useNavigation();
  const { fiveStepSessions, badToGoodTricks, painPleasureDecisions } =
    useDatabase();

  return (
    <ScreenShell
      title="ابزارهای ذهنی"
      subtitle="حل مسئله · تغییر تونل واقعیت · تصمیم‌گیری شفاف"
      icon={<Zap size={20} className="text-[#38BDF8]" />}
      hasFloatingTabBar
    >
      {/* Tool 1: 5 Steps */}
      <Card variant="highlight" className="flex flex-col gap-3.5">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[15px] bg-[#38BDF8]/14 text-[#38BDF8]">
            <Layers size={21} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-[15px] font-bold text-[#F8FAFC]">
                ۵ مرحله حل مسئله
              </h2>
              <span className="text-xs text-[#38BDF8] tabular-nums">
                {toPersianDigits(fiveStepSessions.length)} جلسه
              </span>
            </div>
            <p className="mt-1 text-xs leading-5 text-[#94A3B8]">
              مشخص کردن خواسته · درخواست · تجسم · تشکر · رهاسازی
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              navigate({ name: 'FiveSteps', params: { initialMode: 'wizard' } })
            }
            className="flex h-11 flex-1 items-center justify-center gap-1.5 rounded-[14px] bg-[#38BDF8] text-xs font-bold text-[#070B14] transition active:scale-[0.98] cursor-pointer"
          >
            <Plus size={16} strokeWidth={2.6} />
            <span>شروع ۵ مرحله</span>
            <ArrowLeft size={15} />
          </button>
          <button
            type="button"
            onClick={() =>
              navigate({ name: 'FiveSteps', params: { initialMode: 'history' } })
            }
            className="flex h-11 items-center justify-center gap-1.5 rounded-[14px] border border-white/[0.08] bg-[#0D111D] px-4 text-xs font-medium text-[#CBD5E1] hover:text-[#F8FAFC] cursor-pointer"
          >
            <History size={15} />
            <span>تاریخچه</span>
          </button>
        </div>
      </Card>

      {/* Tool 2: Bad-to-Good Trick */}
      <Card className="flex flex-col gap-3.5">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[15px] bg-[#FB7185]/14 text-[#FB7185]">
            <RefreshCw size={20} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-[15px] font-bold text-[#F8FAFC]">
                تریک بدتوگود
              </h2>
              <span className="text-xs text-[#FB7185] tabular-nums">
                {toPersianDigits(badToGoodTricks.length)} تریک
              </span>
            </div>
            <p className="mt-1 text-xs leading-5 text-[#94A3B8]">
              شناسایی درد · ساخت نقطه مقابل · ورود به تونل واقعیت جدید
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              navigate({ name: 'BadToGood', params: { initialMode: 'wizard' } })
            }
            className="flex h-11 flex-1 items-center justify-center gap-1.5 rounded-[14px] bg-[#FB7185] text-xs font-bold text-[#070B14] transition active:scale-[0.98] cursor-pointer"
          >
            <Plus size={16} strokeWidth={2.6} />
            <span>شروع تریک جدید</span>
            <ArrowLeft size={15} />
          </button>
          <button
            type="button"
            onClick={() =>
              navigate({ name: 'BadToGood', params: { initialMode: 'history' } })
            }
            className="flex h-11 items-center justify-center gap-1.5 rounded-[14px] border border-white/[0.08] bg-[#0D111D] px-4 text-xs font-medium text-[#CBD5E1] hover:text-[#F8FAFC] cursor-pointer"
          >
            <History size={15} />
            <span>تاریخچه</span>
          </button>
        </div>
      </Card>

      {/* Tool 3: Pain & Pleasure Lever */}
      <Card className="flex flex-col gap-3.5">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[15px] bg-[#34D399]/14 text-[#34D399]">
            <Scale size={20} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-[15px] font-bold text-[#F8FAFC]">
                اهرم رنج و لذت
              </h2>
              <span className="text-xs text-[#34D399] tabular-nums">
                {toPersianDigits(painPleasureDecisions.length)} تصمیم
              </span>
            </div>
            <p className="mt-1 text-xs leading-5 text-[#94A3B8]">
              جدول دونیروی مستقل برای تصمیم‌گیری و ایجاد انگیزه عملی
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate({ name: 'PainPleasureList' })}
          className="flex h-11 w-full items-center justify-center gap-1.5 rounded-[14px] bg-[#34D399] text-xs font-bold text-[#070B14] transition active:scale-[0.98] cursor-pointer"
        >
          <List size={16} strokeWidth={2.4} />
          <span>ورود به لیست تصمیمات</span>
          <ArrowLeft size={15} />
        </button>
      </Card>
    </ScreenShell>
  );
};
