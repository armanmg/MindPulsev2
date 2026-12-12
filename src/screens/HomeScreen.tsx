import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  Compass,
  Eye,
  Flame,
  ListChecks,
  Moon,
  Settings,
  Sun,
  Trash2,
} from 'lucide-react';
import { Card } from '../components/Card';
import { useToast } from '../components/FeedbackToast';
import { MoodCheckInForm } from '../components/MoodCheckInForm';
import { ProgressRing } from '../components/ProgressRing';
import { ScreenShell } from '../components/ScreenShell';
import { MOOD_OPTIONS } from '../constants/methodologies';
import { useDatabase } from '../db/DatabaseContext';
import { MoodEntry } from '../db/types';
import { useNavigation } from '../navigation/NavigationContext';
import {
  formatRelativeJalaliDateTime,
  getJalaliInfo,
  getLast7DaysJalali,
  getTimeGreeting,
  isoToJalaliKey,
  toPersianDigits,
} from '../utils/jalali';

export const HomeScreen: React.FC = () => {
  const { navigate, setActiveTab } = useNavigation();
  const {
    recentMoods,
    removeMood,
    routines,
    todayRoutineLogs,
    streaks,
    polarisEntries,
    goals,
    quickTasks,
    decisionAudits,
  } = useDatabase();
  const { showToast } = useToast();

  const [selectedDayFilter, setSelectedDayFilter] = useState<string | null>(
    null
  );

  const today = useMemo(() => getJalaliInfo(new Date()), []);
  const greeting = useMemo(() => getTimeGreeting(new Date()), []);
  const last7Days = useMemo(() => getLast7DaysJalali(), []);

  const moodsByDay = useMemo(() => {
    const map: Record<string, MoodEntry[]> = {};
    for (const entry of recentMoods) {
      const key = isoToJalaliKey(entry.created_at);
      if (!map[key]) map[key] = [];
      map[key].push(entry);
    }
    return map;
  }, [recentMoods]);

  const displayedMoods = useMemo(() => {
    if (selectedDayFilter) {
      return moodsByDay[selectedDayFilter] ?? [];
    }
    return recentMoods.slice(0, 10);
  }, [moodsByDay, recentMoods, selectedDayFilter]);

  const morningRoutines = useMemo(
    () => routines.filter((r) => r.type === 'morning'),
    [routines]
  );
  const nightRoutines = useMemo(
    () => routines.filter((r) => r.type === 'night'),
    [routines]
  );
  const completedRoutineIds = useMemo(
    () =>
      new Set(
        todayRoutineLogs
          .filter((l) => l.is_completed === 1)
          .map((l) => l.routine_id)
      ),
    [todayRoutineLogs]
  );

  const morningDone = morningRoutines.filter((r) =>
    completedRoutineIds.has(r.id)
  ).length;
  const nightDone = nightRoutines.filter((r) =>
    completedRoutineIds.has(r.id)
  ).length;

  const hasMorningPolaris = useMemo(
    () =>
      polarisEntries.some(
        (p) => p.type === 'morning' && p.date === today.dateKey
      ),
    [polarisEntries, today.dateKey]
  );
  const hasNightPolaris = useMemo(
    () =>
      polarisEntries.some(
        (p) => p.type === 'night' && p.date === today.dateKey
      ),
    [polarisEntries, today.dateKey]
  );

  const openDailyGoals = useMemo(
    () =>
      goals.filter(
        (g) =>
          g.level === 'daily' &&
          g.status !== 'done' &&
          (!g.target_date || g.target_date === today.dateKey)
      ).length,
    [goals, today.dateKey]
  );
  const openQuickTasks = useMemo(
    () => quickTasks.filter((t) => t.status === 'todo').length,
    [quickTasks]
  );
  const todayAudits = useMemo(
    () => decisionAudits.filter((a) => a.date === today.dateKey),
    [decisionAudits, today.dateKey]
  );
  const pendingAuditsCount = useMemo(
    () => decisionAudits.filter((a) => a.is_reviewed === 0).length,
    [decisionAudits]
  );

  const handleDeleteMood = async (id: number) => {
    await removeMood(id);
    showToast('ثبت روحیه حذف شد.');
  };

  return (
    <ScreenShell hasFloatingTabBar>
      {/* Editorial Greeting Header */}
      <div className="flex items-start justify-between gap-3 pt-1">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
            <span className="font-medium text-[#38BDF8]">{today.fullLabel}</span>
            {streaks.overall > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 font-semibold text-[#FBBF24] tabular-nums">
                  <Flame size={12} />
                  {toPersianDigits(streaks.overall)} روز پیوسته
                </span>
              </>
            )}
          </div>
          <h1 className="mt-1 text-[22px] font-bold tracking-tight text-[#F8FAFC]">
            {greeting.greeting}
          </h1>
          <p className="mt-0.5 text-xs text-[#94A3B8]">{greeting.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => navigate({ name: 'Settings' })}
          aria-label="تنظیمات"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/[0.08] bg-[#121726] text-[#CBD5E1] transition duration-150 active:scale-95 hover:border-[#38BDF8]/40 hover:text-[#38BDF8] cursor-pointer"
        >
          <Settings size={19} />
        </button>
      </div>

      {/* Primary Focal Anchor: 3-Second Mood Check-In */}
      <Card variant="highlight" className="flex flex-col gap-3.5">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-[15px] font-bold text-[#F8FAFC]">
            الان حالم چطوره؟
          </h2>
          <span className="text-[11px] text-[#94A3B8]">ثبت زیر ۳ ثانیه</span>
        </div>
        <MoodCheckInForm
          compact
          onManageCliches={() => navigate({ name: 'ClicheManager' })}
        />
      </Card>

      {/* 2026 Daily Pulse Bento Grid */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() =>
            navigate({ name: 'RoutineDaily', params: { initialType: 'morning' } })
          }
          className="flex items-center justify-between gap-2 rounded-[20px] border border-white/[0.065] bg-[#121726] p-3.5 text-right shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition duration-150 active:scale-[0.98] hover:border-[#FBBF24]/35 cursor-pointer"
        >
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 text-[#FBBF24]">
              <Sun size={15} />
              <span className="text-xs font-bold">روتین صبح</span>
            </div>
            <div className="mt-1.5 text-lg font-bold leading-none text-[#F8FAFC] tabular-nums">
              {morningRoutines.length > 0
                ? `${toPersianDigits(morningDone)}/${toPersianDigits(morningRoutines.length)}`
                : '—'}
            </div>
            <div className="mt-1 text-[11px] text-[#64748B]">
              {morningRoutines.length > 0 ? 'انجام‌شده' : 'تعریف کن'}
            </div>
          </div>
          <ProgressRing
            value={morningDone}
            max={Math.max(morningRoutines.length, 1)}
            color="#FBBF24"
          />
        </button>

        <button
          type="button"
          onClick={() =>
            navigate({ name: 'RoutineDaily', params: { initialType: 'night' } })
          }
          className="flex items-center justify-between gap-2 rounded-[20px] border border-white/[0.065] bg-[#121726] p-3.5 text-right shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition duration-150 active:scale-[0.98] hover:border-[#38BDF8]/35 cursor-pointer"
        >
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 text-[#38BDF8]">
              <Moon size={15} />
              <span className="text-xs font-bold">روتین شب</span>
            </div>
            <div className="mt-1.5 text-lg font-bold leading-none text-[#F8FAFC] tabular-nums">
              {nightRoutines.length > 0
                ? `${toPersianDigits(nightDone)}/${toPersianDigits(nightRoutines.length)}`
                : '—'}
            </div>
            <div className="mt-1 text-[11px] text-[#64748B]">
              {nightRoutines.length > 0 ? 'انجام‌شده' : 'تعریف کن'}
            </div>
          </div>
          <ProgressRing
            value={nightDone}
            max={Math.max(nightRoutines.length, 1)}
            color="#38BDF8"
          />
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('Polaris')}
          className="flex flex-col gap-2 rounded-[20px] border border-white/[0.065] bg-[#121726] p-3.5 text-right shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition duration-150 active:scale-[0.98] hover:border-[#38BDF8]/35 cursor-pointer"
        >
          <div className="flex items-center gap-1.5 text-[#38BDF8]">
            <Compass size={15} />
            <span className="text-xs font-bold">پولاریس امروز</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-[#94A3B8]">
            <span className={hasMorningPolaris ? 'font-semibold text-[#34D399]' : ''}>
              صبح {hasMorningPolaris ? '✓' : '·'}
            </span>
            <span aria-hidden="true">/</span>
            <span className={hasNightPolaris ? 'font-semibold text-[#34D399]' : ''}>
              شب {hasNightPolaris ? '✓' : '·'}
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('Planning')}
          className="flex flex-col gap-2 rounded-[20px] border border-white/[0.065] bg-[#121726] p-3.5 text-right shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition duration-150 active:scale-[0.98] hover:border-[#34D399]/35 cursor-pointer"
        >
          <div className="flex items-center gap-1.5 text-[#34D399]">
            <ListChecks size={15} />
            <span className="text-xs font-bold">برنامه امروز</span>
          </div>
          <div className="text-xs text-[#94A3B8] tabular-nums">
            {toPersianDigits(openDailyGoals)} هدف · {toPersianDigits(openQuickTasks)} کار یهویی
          </div>
        </button>

        {/* Daily Decision Audit Spotlight Row */}
        <button
          type="button"
          onClick={() => setActiveTab('Audit')}
          className="col-span-2 flex min-h-[64px] items-center justify-between gap-3 rounded-[20px] border border-white/[0.075] bg-[#121726] px-4 py-3.5 text-right shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition duration-150 active:scale-[0.99] hover:border-[#38BDF8]/40 cursor-pointer"
        >
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[14px] bg-[#38BDF8]/12 text-[#38BDF8]">
              <Eye size={19} />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold text-[#F8FAFC]">
                پایش تصمیمات و اقدامات امروز
              </div>
              <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-[#94A3B8] tabular-nums">
                <span>{toPersianDigits(todayAudits.length)} ثبت امروز</span>
                <span aria-hidden="true">·</span>
                <span
                  className={
                    pendingAuditsCount > 0
                      ? 'font-semibold text-[#FBBF24]'
                      : 'text-[#34D399]'
                  }
                >
                  {pendingAuditsCount > 0
                    ? `${toPersianDigits(pendingAuditsCount)} در انتظار بازبینی`
                    : 'همه بررسی شده‌اند'}
                </span>
              </div>
            </div>
          </div>
          <ChevronLeft size={18} className="shrink-0 text-[#64748B]" />
        </button>
      </div>

      {/* 7-Day Mood Rhythm & Unified Hairline Feed */}
      <Card className="flex flex-col gap-3.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-[#F8FAFC]">
            روند روحیه ۷ روز اخیر
          </h3>
          {selectedDayFilter ? (
            <button
              type="button"
              onClick={() => setSelectedDayFilter(null)}
              className="text-xs font-medium text-[#38BDF8] hover:underline cursor-pointer"
            >
              نمایش کل هفته
            </button>
          ) : (
            <span className="text-xs text-[#64748B] tabular-nums">
              {toPersianDigits(recentMoods.length)} ثبت
            </span>
          )}
        </div>

        {/* 7-Day Shamsi Strip */}
        <div className="grid grid-cols-7 gap-1.5">
          {last7Days.map((day) => {
            const entries = moodsByDay[day.dateKey] ?? [];
            const latest = entries[0] ?? null;
            const latestMeta = latest
              ? MOOD_OPTIONS.find((m) => m.key === latest.mood)
              : null;
            const isFiltered = selectedDayFilter === day.dateKey;
            return (
              <button
                key={day.dateKey}
                type="button"
                onClick={() =>
                  setSelectedDayFilter((prev) =>
                    prev === day.dateKey ? null : day.dateKey
                  )
                }
                className="flex min-h-[68px] flex-col items-center justify-center gap-1 rounded-[14px] border py-2 transition duration-150 active:scale-95 cursor-pointer"
                style={{
                  borderColor: isFiltered
                    ? '#38BDF8'
                    : latestMeta
                    ? `${latestMeta.color}55`
                    : day.isToday
                    ? 'rgba(56,189,248,0.35)'
                    : 'rgba(255,255,255,0.055)',
                  backgroundColor: latestMeta
                    ? latestMeta.bgColor
                    : '#0D111D',
                }}
              >
                <span className="text-[10px] text-[#94A3B8]">
                  {day.weekdayShort}
                </span>
                <span className="text-base leading-5">
                  {latestMeta ? latestMeta.emoji : '·'}
                </span>
                <span className="text-[10px] text-[#64748B] tabular-nums">
                  {toPersianDigits(day.jd)}
                </span>
              </button>
            );
          })}
        </div>

        {/* Unified Hairline Mood History */}
        {displayedMoods.length === 0 ? (
          <p className="py-5 text-center text-xs text-[#64748B]">
            {selectedDayFilter
              ? 'در این روز روحیه‌ای ثبت نشده است.'
              : 'هنوز روحیه‌ای ثبت نشده؛ از کارت بالا یا دکمه سریع شروع کن.'}
          </p>
        ) : (
          <div className="divide-y divide-white/[0.06] border-t border-white/[0.06]">
            {displayedMoods.map((entry) => {
              const meta = MOOD_OPTIONS.find((m) => m.key === entry.mood);
              return (
                <div
                  key={entry.id}
                  className="flex items-start justify-between gap-2.5 py-3 first:pt-3 last:pb-0.5"
                >
                  <div className="flex min-w-0 flex-1 items-start gap-2.5">
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] text-lg"
                      style={{ backgroundColor: meta?.bgColor ?? '#171E31' }}
                    >
                      {meta?.emoji ?? '·'}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5 text-xs">
                        <span
                          className="font-bold"
                          style={{ color: meta?.color ?? '#F8FAFC' }}
                        >
                          {meta?.label ?? entry.mood}
                        </span>
                        <span className="text-[#475569]" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-[11px] text-[#64748B] tabular-nums">
                          {formatRelativeJalaliDateTime(entry.created_at)}
                        </span>
                      </div>
                      {entry.reason && (
                        <p className="mt-1 text-xs leading-5 text-[#E2E8F0]">
                          {entry.reason}
                        </p>
                      )}
                      {entry.selected_cliche && (
                        <p className="mt-1 text-[11px] leading-5 text-[#38BDF8]">
                          {entry.selected_cliche}
                        </p>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteMood(entry.id)}
                    aria-label="حذف"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#64748B] transition hover:bg-[#F87171]/15 hover:text-[#F87171] cursor-pointer"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </ScreenShell>
  );
};
