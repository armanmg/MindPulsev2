import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Flame,
  Moon,
  SlidersHorizontal,
  Square,
  Sun,
  Volume2,
} from 'lucide-react';
import { Card } from '../components/Card';
import { useToast } from '../components/FeedbackToast';
import { ProgressRing } from '../components/ProgressRing';
import { ScreenShell } from '../components/ScreenShell';
import { useDatabase } from '../db/DatabaseContext';
import { DayPeriodType, RoutineLog } from '../db/types';
import { useNavigation } from '../navigation/NavigationContext';
import { audioService } from '../services/audioService';
import { extractAudioLabel } from '../services/audioTypes';
import { getJalaliInfo, toPersianDigits } from '../utils/jalali';

interface RoutineDailyScreenProps {
  initialType?: DayPeriodType;
}

export const RoutineDailyScreen: React.FC<RoutineDailyScreenProps> = ({
  initialType,
}) => {
  const { goBack, navigate } = useNavigation();
  const {
    routines,
    todayRoutineLogs,
    streaks,
    getRoutineLogsForDate,
    toggleRoutineLog,
  } = useDatabase();
  const { showToast } = useToast();

  const [period, setPeriod] = useState<DayPeriodType>(
    initialType ?? (new Date().getHours() >= 17 ? 'night' : 'morning')
  );
  const [dayOffset, setDayOffset] = useState(0);
  const [dateLogs, setDateLogs] = useState<RoutineLog[]>(todayRoutineLogs);
  const [playingRoutineId, setPlayingRoutineId] = useState<number | null>(null);

  const selectedDate = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + dayOffset);
    return getJalaliInfo(d);
  }, [dayOffset]);

  useEffect(() => {
    let mounted = true;
    if (dayOffset === 0) {
      setDateLogs(todayRoutineLogs);
      return;
    }
    (async () => {
      const logs = await getRoutineLogsForDate(selectedDate.dateKey);
      if (mounted) setDateLogs(logs);
    })();
    return () => {
      mounted = false;
    };
  }, [dayOffset, selectedDate.dateKey, todayRoutineLogs, getRoutineLogsForDate]);

  useEffect(() => {
    return () => {
      audioService.stopPlayback().catch(() => {});
    };
  }, []);

  const periodRoutines = useMemo(
    () => routines.filter((r) => r.type === period),
    [routines, period]
  );

  const completedSet = useMemo(
    () =>
      new Set(
        dateLogs.filter((l) => l.is_completed === 1).map((l) => l.routine_id)
      ),
    [dateLogs]
  );

  const doneCount = periodRoutines.filter((r) => completedSet.has(r.id)).length;
  const totalCount = periodRoutines.length;
  const progressPct =
    totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;
  const accentColor = period === 'morning' ? '#FBBF24' : '#38BDF8';

  const handleToggle = async (routineId: number) => {
    const nowDone = await toggleRoutineLog(routineId, selectedDate.dateKey);
    const updated = await getRoutineLogsForDate(selectedDate.dateKey);
    setDateLogs(updated);
    if (nowDone) {
      showToast('آفرین! یک قدم دیگر در روتین امروزت ثبت شد.');
    }
  };

  const handleTogglePlay = async (routineId: number, uri: string) => {
    if (playingRoutineId === routineId) {
      await audioService.stopPlayback();
      setPlayingRoutineId(null);
      return;
    }
    try {
      setPlayingRoutineId(routineId);
      await audioService.playAudio(uri, () => setPlayingRoutineId(null));
    } catch (err) {
      setPlayingRoutineId(null);
      showToast(err instanceof Error ? err.message : 'خطا در پخش فایل صوتی');
    }
  };

  return (
    <ScreenShell
      title="روتین روزانه من"
      subtitle={selectedDate.fullLabel}
      onBack={goBack}
      leftAction={
        <button
          type="button"
          onClick={() =>
            navigate({
              name: 'RoutineManager',
              params: { initialType: period },
            })
          }
          className="flex h-9 items-center gap-1.5 rounded-full border border-[#38BDF8]/25 bg-[#38BDF8]/[0.08] px-3 text-[11px] font-semibold text-[#38BDF8] transition hover:bg-[#38BDF8]/15 cursor-pointer"
        >
          <SlidersHorizontal size={13} />
          <span>مدیریت</span>
        </button>
      }
    >
      {/* Streak + Ring Progress Hero */}
      <Card variant="highlight" className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center">
            <ProgressRing
              value={doneCount}
              max={Math.max(1, totalCount)}
              size={54}
              strokeWidth={4.5}
              color={accentColor}
            />
            <span
              className="tnum absolute text-xs font-extrabold"
              style={{ color: accentColor }}
            >
              {toPersianDigits(progressPct)}٪
            </span>
          </div>
          <div>
            <div className="flex items-center gap-1.5 text-sm font-bold text-[#F8FAFC]">
              <Flame size={15} className="text-[#FBBF24]" />
              <span className="tnum">
                استریک پیوسته: {toPersianDigits(streaks.overall)} روز
              </span>
            </div>
            <div className="tnum mt-1 text-[11px] text-[#94A3B8]">
              صبح {toPersianDigits(streaks.morning)} روز · شب{' '}
              {toPersianDigits(streaks.night)} روز
            </div>
            <div className="tnum mt-0.5 text-[11px] font-semibold" style={{ color: accentColor }}>
              انجام‌شده: {toPersianDigits(doneCount)} از {toPersianDigits(totalCount)}
            </div>
          </div>
        </div>
      </Card>

      {/* Date Stepper */}
      <div className="flex items-center justify-between rounded-[18px] border border-white/[0.07] bg-[#121726] px-2 py-1.5">
        <button
          type="button"
          onClick={() => setDayOffset((d) => d - 1)}
          className="flex h-10 items-center gap-1 rounded-[12px] px-2.5 text-xs font-medium text-[#94A3B8] transition hover:bg-white/[0.05] hover:text-[#F8FAFC] cursor-pointer"
        >
          <ChevronRight size={16} />
          <span>روز قبل</span>
        </button>
        <button
          type="button"
          onClick={() => setDayOffset(0)}
          className="text-center cursor-pointer"
        >
          <div className="text-xs font-bold text-[#F8FAFC]">
            {selectedDate.isToday ? 'امروز' : selectedDate.shortLabel}
          </div>
          <div className="tnum text-[10px] font-medium text-[#38BDF8]">
            {selectedDate.persianNumeric}
          </div>
        </button>
        <button
          type="button"
          disabled={dayOffset >= 0}
          onClick={() => setDayOffset((d) => Math.min(0, d + 1))}
          className="flex h-10 items-center gap-1 rounded-[12px] px-2.5 text-xs font-medium text-[#94A3B8] transition hover:bg-white/[0.05] hover:text-[#F8FAFC] disabled:opacity-30 cursor-pointer"
        >
          <span>روز بعد</span>
          <ChevronLeft size={16} />
        </button>
      </div>

      {/* Period Segmented Toggle */}
      <div className="mp-segmented grid grid-cols-2">
        <button
          type="button"
          onClick={() => setPeriod('morning')}
          className={`flex h-10 items-center justify-center gap-1.5 rounded-[12px] text-xs font-bold transition cursor-pointer ${
            period === 'morning'
              ? 'bg-[#FBBF24]/15 text-[#FBBF24] ring-1 ring-[#FBBF24]/35'
              : 'text-[#94A3B8] hover:text-[#F8FAFC]'
          }`}
        >
          <Sun size={15} />
          <span>روتین صبح</span>
        </button>
        <button
          type="button"
          onClick={() => setPeriod('night')}
          className={`flex h-10 items-center justify-center gap-1.5 rounded-[12px] text-xs font-bold transition cursor-pointer ${
            period === 'night'
              ? 'bg-[#38BDF8]/15 text-[#38BDF8] ring-1 ring-[#38BDF8]/35'
              : 'text-[#94A3B8] hover:text-[#F8FAFC]'
          }`}
        >
          <Moon size={15} />
          <span>روتین شب</span>
        </button>
      </div>

      {/* Checklist */}
      {periodRoutines.length === 0 ? (
        <Card className="py-10 text-center">
          <p className="text-xs text-[#94A3B8]">
            هنوز آیتمی برای {period === 'morning' ? 'روتین صبح' : 'روتین شب'}{' '}
            تعریف نکردی.
          </p>
          <button
            type="button"
            onClick={() =>
              navigate({
                name: 'RoutineManager',
                params: { initialType: period },
              })
            }
            className="mt-3.5 h-10 rounded-[14px] bg-[#38BDF8] px-4 text-xs font-bold text-[#07101C] cursor-pointer"
          >
            افزودن آیتم روتین
          </button>
        </Card>
      ) : (
        <div className="flex flex-col gap-2.5">
          {periodRoutines.map((item) => {
            const checked = completedSet.has(item.id);
            const isPlaying = playingRoutineId === item.id;
            return (
              <Card
                key={item.id}
                className={`flex flex-col gap-2.5 transition ${
                  checked ? 'border-[#34D399]/30 bg-[#34D399]/[0.05]' : ''
                }`}
              >
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => handleToggle(item.id)}
                    className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-[8px] border transition cursor-pointer"
                    style={{
                      backgroundColor: checked ? '#34D399' : '#0D111D',
                      borderColor: checked ? '#34D399' : 'rgba(255,255,255,0.18)',
                    }}
                  >
                    {checked && <Check size={14} color="#07101C" strokeWidth={3} />}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggle(item.id)}
                    className="min-w-0 flex-1 text-right cursor-pointer"
                  >
                    <div
                      className={`text-sm font-semibold ${
                        checked
                          ? 'line-through text-[#64748B]'
                          : 'text-[#F8FAFC]'
                      }`}
                    >
                      {item.title}
                    </div>
                    {item.description && (
                      <p className="mt-0.5 text-xs leading-5 text-[#94A3B8]">
                        {item.description}
                      </p>
                    )}
                  </button>
                </div>

                {item.audio_file_path && (
                  <button
                    type="button"
                    onClick={() =>
                      handleTogglePlay(item.id, item.audio_file_path!)
                    }
                    className={`flex h-10 items-center gap-2 rounded-[12px] border px-3 text-xs font-semibold transition cursor-pointer ${
                      isPlaying
                        ? 'border-[#38BDF8]/50 bg-[#38BDF8]/12 text-[#38BDF8]'
                        : 'border-white/[0.07] bg-[#0D111D] text-[#94A3B8] hover:text-[#F8FAFC]'
                    }`}
                  >
                    {isPlaying ? <Square size={14} /> : <Volume2 size={14} />}
                    <span className="truncate">
                      {isPlaying
                        ? 'در حال پخش... (برای توقف بزن)'
                        : extractAudioLabel(item.audio_file_path)}
                    </span>
                  </button>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </ScreenShell>
  );
};
