import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  Lightbulb,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import { Card } from '../components/Card';
import { useToast } from '../components/FeedbackToast';
import { ScreenShell } from '../components/ScreenShell';
import { useDatabase } from '../db/DatabaseContext';
import { DecisionAudit } from '../db/types';
import {
  getJalaliInfo,
  jalaliKeyToReadable,
  toPersianDigits,
} from '../utils/jalali';

type FilterMode = 'all' | 'pending' | 'unsatisfied' | 'satisfied';

function getCurrentTimeHHMM(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

interface YesNoQuestionProps {
  index: number;
  question: string;
  value: boolean | null;
  onChange: (next: boolean | null) => void;
  polarity: 'yes_is_warning' | 'yes_is_good' | 'neutral';
}

const YesNoQuestion: React.FC<YesNoQuestionProps> = ({
  index,
  question,
  value,
  onChange,
  polarity,
}) => {
  const yesActive =
    polarity === 'yes_is_good'
      ? 'bg-[#34D399]/18 text-[#34D399] border-[#34D399]/60'
      : polarity === 'yes_is_warning'
      ? 'bg-[#FB7185]/18 text-[#FB7185] border-[#FB7185]/60'
      : 'bg-[#38BDF8]/18 text-[#38BDF8] border-[#38BDF8]/60';

  const noActive =
    polarity === 'yes_is_good'
      ? 'bg-[#FB7185]/18 text-[#FB7185] border-[#FB7185]/60'
      : polarity === 'yes_is_warning'
      ? 'bg-[#34D399]/18 text-[#34D399] border-[#34D399]/60'
      : 'bg-[#94A3B8]/18 text-[#F8FAFC] border-[#94A3B8]/50';

  return (
    <div className="flex flex-col gap-2.5 py-3.5 first:pt-1 last:pb-1">
      <div className="flex items-start justify-between gap-2">
        <span className="text-[13px] font-medium leading-6 text-[#F1F5F9]">
          <span className="ml-1.5 font-bold text-[#38BDF8] tabular-nums">
            {toPersianDigits(index)}.
          </span>
          {question}
        </span>
        {value === null && (
          <span className="shrink-0 text-[11px] text-[#64748B]">بی‌پاسخ</span>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => onChange(value === true ? null : true)}
          className={`flex min-h-[42px] items-center justify-center rounded-[12px] border text-xs font-bold transition duration-150 active:scale-[0.98] cursor-pointer ${
            value === true
              ? yesActive
              : 'border-white/[0.07] bg-[#0D111D] text-[#94A3B8] hover:text-[#F8FAFC]'
          }`}
        >
          بله
        </button>
        <button
          type="button"
          onClick={() => onChange(value === false ? null : false)}
          className={`flex min-h-[42px] items-center justify-center rounded-[12px] border text-xs font-bold transition duration-150 active:scale-[0.98] cursor-pointer ${
            value === false
              ? noActive
              : 'border-white/[0.07] bg-[#0D111D] text-[#94A3B8] hover:text-[#F8FAFC]'
          }`}
        >
          خیر
        </button>
      </div>
    </div>
  );
};

export const DecisionAuditScreen: React.FC = () => {
  const { decisionAudits, saveDecisionAudit, removeDecisionAudit } =
    useDatabase();
  const { showToast } = useToast();

  const [mode, setMode] = useState<'list' | 'form'>('list');
  const [dayOffset, setDayOffset] = useState<number | null>(0);
  const [filterMode, setFilterMode] = useState<FilterMode>('all');

  const [editingId, setEditingId] = useState<number | undefined>(undefined);
  const [formDayOffset, setFormDayOffset] = useState<number>(0);
  const [formDateOverride, setFormDateOverride] = useState<string | null>(null);
  const [actionTime, setActionTime] = useState<string>(() =>
    getCurrentTimeHHMM()
  );
  const [actionText, setActionText] = useState('');
  const [goalText, setGoalText] = useState('');
  const [wantedFakeDopamine, setWantedFakeDopamine] = useState<boolean | null>(
    null
  );
  const [helpedMainGoal, setHelpedMainGoal] = useState<boolean | null>(null);
  const [dueToLaziness, setDueToLaziness] = useState<boolean | null>(null);
  const [affectedBeliefs, setAffectedBeliefs] = useState<boolean | null>(null);
  const [beliefNote, setBeliefNote] = useState('');
  const [wastedTime, setWastedTime] = useState<boolean | null>(null);
  const [selfDeceived, setSelfDeceived] = useState<boolean | null>(null);
  const [isSatisfied, setIsSatisfied] = useState<boolean | null>(null);
  const [betterAlternative, setBetterAlternative] = useState('');
  const [saving, setSaving] = useState(false);

  const selectedListJalali = useMemo(() => {
    if (dayOffset === null) return null;
    const d = new Date();
    d.setDate(d.getDate() + dayOffset);
    return getJalaliInfo(d);
  }, [dayOffset]);

  const formDateJalali = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + formDayOffset);
    return getJalaliInfo(d);
  }, [formDayOffset]);

  const effectiveFormDateKey = formDateOverride ?? formDateJalali.dateKey;

  const scopedAudits = useMemo(() => {
    if (!selectedListJalali) return decisionAudits;
    return decisionAudits.filter((a) => a.date === selectedListJalali.dateKey);
  }, [decisionAudits, selectedListJalali]);

  const filteredAudits = useMemo(() => {
    return scopedAudits.filter((item) => {
      if (filterMode === 'pending') return item.is_reviewed === 0;
      if (filterMode === 'unsatisfied') return item.is_satisfied === false;
      if (filterMode === 'satisfied') return item.is_satisfied === true;
      return true;
    });
  }, [scopedAudits, filterMode]);

  const stats = useMemo(() => {
    const total = scopedAudits.length;
    const pending = scopedAudits.filter((a) => a.is_reviewed === 0).length;
    const satisfied = scopedAudits.filter((a) => a.is_satisfied === true).length;
    const unsatisfied = scopedAudits.filter(
      (a) => a.is_satisfied === false
    ).length;
    const fakeDopamine = scopedAudits.filter(
      (a) => a.wanted_fake_dopamine === true
    ).length;
    const helpedGoal = scopedAudits.filter(
      (a) => a.helped_main_goal === true
    ).length;
    const laziness = scopedAudits.filter(
      (a) => a.due_to_laziness === true
    ).length;
    const wasted = scopedAudits.filter((a) => a.wasted_time === true).length;
    const deceived = scopedAudits.filter(
      (a) => a.self_deceived === true
    ).length;
    const beliefs = scopedAudits.filter(
      (a) => a.affected_beliefs === true
    ).length;
    const ratedCount = satisfied + unsatisfied;
    const satisfactionPct =
      ratedCount > 0 ? Math.round((satisfied / ratedCount) * 100) : null;

    return {
      total,
      pending,
      satisfied,
      unsatisfied,
      fakeDopamine,
      helpedGoal,
      laziness,
      wasted,
      deceived,
      beliefs,
      satisfactionPct,
    };
  }, [scopedAudits]);

  const answeredCount = useMemo(() => {
    return [
      wantedFakeDopamine,
      helpedMainGoal,
      dueToLaziness,
      affectedBeliefs,
      wastedTime,
      selfDeceived,
      isSatisfied,
    ].filter((v) => v !== null).length;
  }, [
    wantedFakeDopamine,
    helpedMainGoal,
    dueToLaziness,
    affectedBeliefs,
    wastedTime,
    selfDeceived,
    isSatisfied,
  ]);

  const openNewForm = () => {
    setEditingId(undefined);
    setFormDayOffset(dayOffset ?? 0);
    setFormDateOverride(null);
    setActionTime(getCurrentTimeHHMM());
    setActionText('');
    setGoalText('');
    setWantedFakeDopamine(null);
    setHelpedMainGoal(null);
    setDueToLaziness(null);
    setAffectedBeliefs(null);
    setBeliefNote('');
    setWastedTime(null);
    setSelfDeceived(null);
    setIsSatisfied(null);
    setBetterAlternative('');
    setMode('form');
  };

  const openEditForm = (item: DecisionAudit) => {
    setEditingId(item.id);
    setFormDateOverride(item.date);
    setActionTime(item.action_time);
    setActionText(item.action_text);
    setGoalText(item.goal_text ?? '');
    setWantedFakeDopamine(item.wanted_fake_dopamine);
    setHelpedMainGoal(item.helped_main_goal);
    setDueToLaziness(item.due_to_laziness);
    setAffectedBeliefs(item.affected_beliefs);
    setBeliefNote(item.belief_note ?? '');
    setWastedTime(item.wasted_time);
    setSelfDeceived(item.self_deceived);
    setIsSatisfied(item.is_satisfied);
    setBetterAlternative(item.better_alternative ?? '');
    setMode('form');
  };

  const handleSave = async () => {
    if (!actionText.trim()) {
      showToast('لطفاً اول بنویس چیکار کردی یا چه تصمیمی گرفتی.');
      return;
    }
    if (saving) return;
    setSaving(true);
    try {
      const saved = await saveDecisionAudit({
        id: editingId,
        date: effectiveFormDateKey,
        action_time: actionTime || getCurrentTimeHHMM(),
        action_text: actionText.trim(),
        goal_text: goalText.trim() || null,
        wanted_fake_dopamine: wantedFakeDopamine,
        helped_main_goal: helpedMainGoal,
        due_to_laziness: dueToLaziness,
        affected_beliefs: affectedBeliefs,
        belief_note: affectedBeliefs ? beliefNote.trim() || null : null,
        wasted_time: wastedTime,
        self_deceived: selfDeceived,
        is_satisfied: isSatisfied,
        better_alternative:
          isSatisfied === false ? betterAlternative.trim() || null : null,
      });
      setMode('list');
      showToast(
        saved.is_reviewed === 1
          ? 'بازبینی صادقانه تصمیم با موفقیت ثبت شد'
          : 'اقدام ثبت شد؛ هر زمان خواستی سوالاتش را تکمیل کن'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    await removeDecisionAudit(id);
    showToast('مورد از پایش تصمیمات حذف شد.');
  };

  if (mode === 'form') {
    const isComplete = answeredCount === 7;
    return (
      <ScreenShell
        title={editingId ? 'بازبینی و ویرایش اقدام' : 'ثبت تصمیم و اقدام'}
        subtitle={
          formDateOverride
            ? jalaliKeyToReadable(formDateOverride)
            : formDateJalali.fullLabel
        }
        onBack={() => setMode('list')}
        footer={
          <button
            type="button"
            disabled={saving || !actionText.trim()}
            onClick={handleSave}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-[14px] text-sm font-bold text-[#070B14] transition active:scale-[0.98] disabled:opacity-45 cursor-pointer"
            style={{
              backgroundColor: isComplete ? '#34D399' : '#38BDF8',
            }}
          >
            <Check size={17} strokeWidth={2.6} />
            <span>
              {saving
                ? 'در حال ذخیره...'
                : isComplete
                ? 'ثبت بازبینی کامل (۷ از ۷)'
                : answeredCount === 0
                ? 'ثبت سریع (بازبینی برای بعد)'
                : `ذخیره (${toPersianDigits(answeredCount)} از ۷ پاسخ داده شد)`}
            </span>
          </button>
        }
      >
        {/* Date & Time Selector */}
        <Card className="flex flex-col gap-2.5">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-xs font-semibold text-[#CBD5E1]">
              زمان انجام اقدام
            </span>
            <span className="text-[11px] text-[#64748B]">
              قابل ثبت برای ساعات یا روزهای قبل
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex h-11 flex-1 items-center justify-between rounded-[14px] border border-white/[0.07] bg-[#0D111D] px-2">
              <button
                type="button"
                onClick={() => {
                  setFormDateOverride(null);
                  setFormDayOffset((d) => d - 1);
                }}
                className="flex h-9 w-9 items-center justify-center rounded-xl text-[#94A3B8] hover:text-[#F8FAFC] cursor-pointer"
                aria-label="روز قبل"
              >
                <ChevronRight size={16} />
              </button>
              <span className="text-xs font-bold text-[#38BDF8] tabular-nums">
                {formDateOverride
                  ? toPersianDigits(formDateOverride)
                  : formDateJalali.isToday
                  ? 'امروز'
                  : formDateJalali.shortLabel}
              </span>
              <button
                type="button"
                disabled={!formDateOverride && formDayOffset >= 0}
                onClick={() => {
                  setFormDateOverride(null);
                  setFormDayOffset((d) => Math.min(0, d + 1));
                }}
                className="flex h-9 w-9 items-center justify-center rounded-xl text-[#94A3B8] hover:text-[#F8FAFC] disabled:opacity-30 cursor-pointer"
                aria-label="روز بعد"
              >
                <ChevronLeft size={16} />
              </button>
            </div>

            <input
              type="time"
              value={actionTime}
              onChange={(e) => setActionTime(e.target.value)}
              dir="ltr"
              className="h-11 rounded-[14px] border border-white/[0.08] bg-[#0D111D] px-3 text-xs font-semibold text-[#38BDF8] tabular-nums"
            />
          </div>
        </Card>

        {/* Action & Goal */}
        <Card variant="highlight" className="flex flex-col gap-3.5">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-[#F8FAFC]">
              چیکار کردم / چه تصمیمی گرفتم؟
            </label>
            <textarea
              value={actionText}
              onChange={(e) => setActionText(e.target.value)}
              placeholder="مثلاً: ۴۰ دقیقه تو اینستاگرام چرخیدم / یا ۳۰ دقیقه روی پروژه‌ام کار کردم..."
              rows={2}
              className="mp-input min-h-[68px] resize-y text-sm leading-6"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-[#F8FAFC]">
              هدفش چی بوده؟
            </label>
            <input
              type="text"
              value={goalText}
              onChange={(e) => setGoalText(e.target.value)}
              placeholder="با چه نیت یا هدفی این کار رو شروع کردم؟"
              className="mp-input"
            />
          </div>
        </Card>

        {/* Honest 7-Question Self-Audit */}
        <Card className="flex flex-col gap-2">
          <div className="mb-1 flex items-baseline justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-[#F8FAFC]">
                بازبینی صادقانه
              </h2>
              <p className="mt-0.5 text-[11px] text-[#94A3B8]">
                می‌توانی الان پر کنی یا بعداً برگردی و پاسخ بدهی
              </p>
            </div>
            <span className="shrink-0 text-xs font-bold text-[#38BDF8] tabular-nums">
              {toPersianDigits(answeredCount)} / ۷
            </span>
          </div>

          <div className="divide-y divide-white/[0.06]">
            <YesNoQuestion
              index={1}
              question="آیا دوپامین لحظه‌ای فیک می‌خواستم؟"
              value={wantedFakeDopamine}
              onChange={setWantedFakeDopamine}
              polarity="yes_is_warning"
            />

            <YesNoQuestion
              index={2}
              question="آیا به هدف اصلیم کمک می‌کرده؟"
              value={helpedMainGoal}
              onChange={setHelpedMainGoal}
              polarity="yes_is_good"
            />

            <YesNoQuestion
              index={3}
              question="آیا به‌خاطر تنبلی این تصمیم رو گرفتم؟"
              value={dueToLaziness}
              onChange={setDueToLaziness}
              polarity="yes_is_warning"
            />

            <div>
              <YesNoQuestion
                index={4}
                question="آیا تأثیری روی باورهام داشت؟"
                value={affectedBeliefs}
                onChange={setAffectedBeliefs}
                polarity="neutral"
              />
              {affectedBeliefs === true && (
                <div className="mp-enter pb-3">
                  <input
                    type="text"
                    value={beliefNote}
                    onChange={(e) => setBeliefNote(e.target.value)}
                    placeholder="چه تأثیری روی باورهات گذاشت؟ (اختیاری)"
                    className="mp-input !text-xs"
                  />
                </div>
              )}
            </div>

            <YesNoQuestion
              index={5}
              question="آیا وقت تلف کردم؟"
              value={wastedTime}
              onChange={setWastedTime}
              polarity="yes_is_warning"
            />

            <YesNoQuestion
              index={6}
              question="آیا خودمو گول زدم که این تصمیم برام خوبه ولی الان صادقانه می‌گم نه؟"
              value={selfDeceived}
              onChange={setSelfDeceived}
              polarity="yes_is_warning"
            />

            <YesNoQuestion
              index={7}
              question="آیا از تصمیمم راضی هستم؟"
              value={isSatisfied}
              onChange={setIsSatisfied}
              polarity="yes_is_good"
            />
          </div>

          {isSatisfied === false && (
            <div className="mp-enter mt-2 flex flex-col gap-2 rounded-[16px] border border-[#FBBF24]/30 bg-[#FBBF24]/[0.06] p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#FBBF24]">
                <Lightbulb size={15} />
                <span>چه جایگزینی می‌تونست تأثیر بهتری بذاره؟</span>
              </div>
              <textarea
                value={betterAlternative}
                onChange={(e) => setBetterAlternative(e.target.value)}
                placeholder="اگر به عقب برمی‌گشتی، چه اقدام یا تصمیم جایگزینی بهترین نتیجه رو برات می‌ساخت؟"
                rows={3}
                className="mp-input min-h-[84px] resize-y text-sm leading-6"
              />
            </div>
          )}
        </Card>
      </ScreenShell>
    );
  }

  const patternItems: { label: string; count: number; tone: string }[] = [
    { label: 'هم‌راستا با هدف', count: stats.helpedGoal, tone: 'text-[#34D399]' },
    { label: 'دوپامین فیک', count: stats.fakeDopamine, tone: 'text-[#FB7185]' },
    { label: 'تنبلی', count: stats.laziness, tone: 'text-[#FBBF24]' },
    { label: 'اتلاف وقت', count: stats.wasted, tone: 'text-[#F87171]' },
    { label: 'خودفریبی', count: stats.deceived, tone: 'text-[#FB7185]' },
    { label: 'اثر روی باورها', count: stats.beliefs, tone: 'text-[#38BDF8]' },
  ].filter((p) => p.count > 0);

  return (
    <ScreenShell
      title="پایش تصمیمات"
      subtitle="رصد صادقانه اقدامات روزانه"
      icon={<Eye size={20} className="text-[#38BDF8]" />}
      leftAction={
        <button
          type="button"
          onClick={openNewForm}
          className="flex min-h-[40px] items-center gap-1.5 rounded-[12px] bg-[#38BDF8] px-3.5 text-xs font-bold text-[#070B14] transition active:scale-95 whitespace-nowrap cursor-pointer"
        >
          <Plus size={15} strokeWidth={2.6} />
          <span>ثبت اقدام</span>
        </button>
      }
      hasFloatingTabBar
    >
      {/* Clean Date Stepper */}
      <div className="flex h-12 items-center justify-between gap-2 rounded-[16px] border border-white/[0.065] bg-[#121726] px-2">
        <button
          type="button"
          onClick={() => setDayOffset((d) => (d === null ? -1 : d - 1))}
          className="flex h-9 items-center gap-0.5 rounded-xl px-2.5 text-xs text-[#94A3B8] hover:text-[#F8FAFC] cursor-pointer"
        >
          <ChevronRight size={15} />
          <span>قبل</span>
        </button>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setDayOffset(0)}
            className={`rounded-xl px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
              dayOffset !== null
                ? 'bg-[#38BDF8]/15 text-[#38BDF8]'
                : 'text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
          >
            {selectedListJalali
              ? selectedListJalali.isToday
                ? 'امروز'
                : selectedListJalali.shortLabel
              : 'امروز'}
          </button>
          <button
            type="button"
            onClick={() => setDayOffset(dayOffset === null ? 0 : null)}
            className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
              dayOffset === null
                ? 'bg-[#38BDF8] text-[#070B14]'
                : 'text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
          >
            همه روزها
          </button>
        </div>

        <button
          type="button"
          disabled={dayOffset === null || dayOffset >= 0}
          onClick={() =>
            setDayOffset((d) => (d === null ? 0 : Math.min(0, d + 1)))
          }
          className="flex h-9 items-center gap-0.5 rounded-xl px-2.5 text-xs text-[#94A3B8] hover:text-[#F8FAFC] disabled:opacity-30 cursor-pointer"
        >
          <span>بعد</span>
          <ChevronLeft size={15} />
        </button>
      </div>

      {/* Unified Hairline Summary Card (No nested boxes) */}
      <Card variant="highlight" className="flex flex-col gap-3.5">
        <div className="grid grid-cols-3 divide-x divide-x-reverse divide-white/[0.07] text-center">
          <div className="px-2">
            <div className="text-xl font-bold text-[#F8FAFC] tabular-nums">
              {toPersianDigits(stats.total)}
            </div>
            <div className="mt-0.5 text-[11px] text-[#94A3B8]">کل اقدامات</div>
          </div>
          <div className="px-2">
            <div className="text-xl font-bold text-[#FBBF24] tabular-nums">
              {toPersianDigits(stats.pending)}
            </div>
            <div className="mt-0.5 text-[11px] text-[#94A3B8]">
              در انتظار بررسی
            </div>
          </div>
          <div className="px-2">
            <div className="text-xl font-bold text-[#34D399] tabular-nums">
              {stats.satisfactionPct !== null
                ? `${toPersianDigits(stats.satisfactionPct)}٪`
                : '—'}
            </div>
            <div className="mt-0.5 text-[11px] text-[#94A3B8]">رضایت صادقانه</div>
          </div>
        </div>

        {patternItems.length > 0 && (
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 border-t border-white/[0.06] pt-3 text-xs tabular-nums">
            {patternItems.map((p, i) => (
              <React.Fragment key={p.label}>
                {i > 0 && (
                  <span className="text-[#334155]" aria-hidden="true">
                    ·
                  </span>
                )}
                <span className={p.tone}>
                  {p.label}: <strong>{toPersianDigits(p.count)}</strong>
                </span>
              </React.Fragment>
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={openNewForm}
          className="flex h-11 w-full items-center justify-center gap-1.5 rounded-[14px] bg-[#38BDF8] text-xs font-bold text-[#070B14] transition active:scale-[0.98] cursor-pointer"
        >
          <Plus size={16} strokeWidth={2.6} />
          <span>ثبت تصمیم یا اقدام جدید</span>
        </button>
      </Card>

      {/* Segmented Filter Tray */}
      <div className="mp-segmented grid-cols-4 gap-1">
        {(
          [
            { key: 'all', label: 'همه' },
            { key: 'pending', label: 'در انتظار' },
            { key: 'unsatisfied', label: 'ناراضی' },
            { key: 'satisfied', label: 'راضی' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilterMode(tab.key)}
            className={`h-9 rounded-[10px] text-xs font-semibold transition whitespace-nowrap cursor-pointer ${
              filterMode === tab.key
                ? 'bg-[#1C253B] text-[#F8FAFC] shadow-sm'
                : 'text-[#94A3B8] hover:text-[#E2E8F0]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Audit Entries Feed */}
      {filteredAudits.length === 0 ? (
        <Card className="py-10 text-center">
          <p className="mx-auto max-w-[260px] text-xs leading-6 text-[#94A3B8]">
            {scopedAudits.length === 0
              ? 'هنوز تصمیمی در این بازه ثبت نشده. اولین اقدامت را بنویس تا با خودت شفاف باشی.'
              : 'موردی با این فیلتر پیدا نشد.'}
          </p>
        </Card>
      ) : (
        <div className="flex flex-col gap-3">
          {filteredAudits.map((item) => {
            const isPending = item.is_reviewed === 0;
            const flags: { label: string; color: string }[] = [];
            if (item.wanted_fake_dopamine === true)
              flags.push({ label: 'دوپامین فیک', color: 'text-[#FB7185]' });
            if (item.helped_main_goal === true)
              flags.push({ label: 'هم‌راستا با هدف اصلی', color: 'text-[#34D399]' });
            if (item.helped_main_goal === false)
              flags.push({ label: 'بی‌ربط به هدف اصلی', color: 'text-[#FB7185]' });
            if (item.due_to_laziness === true)
              flags.push({ label: 'تنبلی', color: 'text-[#FBBF24]' });
            if (item.affected_beliefs === true)
              flags.push({ label: 'اثر روی باورها', color: 'text-[#38BDF8]' });
            if (item.wasted_time === true)
              flags.push({ label: 'اتلاف وقت', color: 'text-[#F87171]' });
            if (item.self_deceived === true)
              flags.push({ label: 'خودفریبی', color: 'text-[#FB7185] font-semibold' });

            return (
              <Card key={item.id} className="flex flex-col gap-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    {/* Unboxed Metadata Line */}
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#94A3B8] tabular-nums">
                      <span className="inline-flex items-center gap-1 text-[#38BDF8]">
                        <Clock size={12} />
                        {toPersianDigits(item.action_time)}
                      </span>
                      {dayOffset === null && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{jalaliKeyToReadable(item.date)}</span>
                        </>
                      )}
                      <span aria-hidden="true">·</span>
                      {isPending ? (
                        <span className="font-semibold text-[#FBBF24]">
                          در انتظار بازبینی
                        </span>
                      ) : item.is_satisfied === true ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-[#34D399]">
                          <CheckCircle2 size={12} />
                          راضی
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-semibold text-[#FB7185]">
                          <AlertTriangle size={12} />
                          نیاز به جایگزین بهتر
                        </span>
                      )}
                    </div>

                    <h3 className="mt-1.5 text-[15px] font-bold leading-6 text-[#F8FAFC]">
                      {item.action_text}
                    </h3>

                    {item.goal_text && (
                      <p className="mt-1 text-xs leading-5 text-[#94A3B8]">
                        <span className="text-[#64748B]">هدف: </span>
                        {item.goal_text}
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-0.5">
                    <button
                      type="button"
                      onClick={() => openEditForm(item)}
                      aria-label="بازبینی یا ویرایش"
                      className="flex h-9 w-9 items-center justify-center rounded-xl text-[#38BDF8] hover:bg-[#38BDF8]/12 cursor-pointer"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      aria-label="حذف"
                      className="flex h-9 w-9 items-center justify-center rounded-xl text-[#64748B] hover:bg-[#F87171]/15 hover:text-[#F87171] cursor-pointer"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                {/* Unboxed Inline Audit Signals */}
                {flags.length > 0 && (
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-white/[0.06] pt-2.5 text-[11px]">
                    {flags.map((f, idx) => (
                      <React.Fragment key={f.label}>
                        {idx > 0 && (
                          <span className="text-[#334155]" aria-hidden="true">
                            ·
                          </span>
                        )}
                        <span className={f.color}>{f.label}</span>
                      </React.Fragment>
                    ))}
                  </div>
                )}

                {item.belief_note && (
                  <p className="text-xs leading-5 text-[#CBD5E1]">
                    <span className="font-semibold text-[#38BDF8]">
                      تأثیر روی باورها:{' '}
                    </span>
                    {item.belief_note}
                  </p>
                )}

                {item.is_satisfied === false && item.better_alternative && (
                  <div className="rounded-[14px] border border-[#34D399]/22 bg-[#34D399]/[0.06] px-3.5 py-2.5 text-xs leading-6 text-[#F1F5F9]">
                    <div className="mb-0.5 flex items-center gap-1.5 text-[11px] font-bold text-[#34D399]">
                      <Lightbulb size={13} />
                      <span>جایگزین بهتر برای دفعه بعد</span>
                    </div>
                    {item.better_alternative}
                  </div>
                )}

                {isPending && (
                  <button
                    type="button"
                    onClick={() => openEditForm(item)}
                    className="flex h-10 w-full items-center justify-center gap-1.5 rounded-[12px] border border-[#FBBF24]/35 bg-[#FBBF24]/12 text-xs font-bold text-[#FBBF24] transition active:scale-[0.98] cursor-pointer"
                  >
                    <Eye size={14} />
                    <span>تکمیل بازبینی صادقانه (۷ سوال)</span>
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
