import React, { useMemo, useState } from 'react';
import {
  Brain,
  CalendarCheck2,
  Check,
  Circle,
  Clock,
  Pencil,
  Plus,
  Trash2,
  Zap,
} from 'lucide-react';
import { Card } from '../components/Card';
import { useToast } from '../components/FeedbackToast';
import { ScreenShell } from '../components/ScreenShell';
import { useDatabase } from '../db/DatabaseContext';
import { GoalItem, GoalLevel, TaskPriority } from '../db/types';
import { useNavigation } from '../navigation/NavigationContext';
import { getJalaliInfo, toPersianDigits } from '../utils/jalali';

const LEVEL_TABS: { key: GoalLevel; label: string }[] = [
  { key: 'daily', label: 'روزانه' },
  { key: 'weekly', label: 'هفتگی' },
  { key: 'monthly', label: 'ماهانه' },
];

const PRIORITY_OPTIONS: {
  key: TaskPriority;
  label: string;
  color: string;
}[] = [
  { key: 'high', label: 'بالا', color: '#FB7185' },
  { key: 'medium', label: 'متوسط', color: '#FBBF24' },
  { key: 'low', label: 'پایین', color: '#34D399' },
];

export const PlanningScreen: React.FC = () => {
  const { navigate } = useNavigation();
  const {
    goals,
    addGoal,
    editGoal,
    cycleGoal,
    removeGoal,
    quickTasks,
    addQuickTask,
    toggleQuickTask,
    removeQuickTask,
    brainDumps,
  } = useDatabase();
  const { showToast } = useToast();

  const today = useMemo(() => getJalaliInfo(new Date()), []);
  const tomorrow = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return getJalaliInfo(d);
  }, []);

  const [activeLevel, setActiveLevel] = useState<GoalLevel>('daily');
  const [dayFilter, setDayFilter] = useState<'today' | 'tomorrow' | 'all'>(
    'today'
  );

  const [goalTitle, setGoalTitle] = useState('');
  const [parentGoalId, setParentGoalId] = useState<number | null>(null);
  const [editingGoalId, setEditingGoalId] = useState<number | null>(null);

  const [taskTitle, setTaskTitle] = useState('');
  const [taskPriority, setTaskPriority] = useState<TaskPriority>('medium');

  const parentCandidates = useMemo(() => {
    if (activeLevel === 'daily') {
      return goals.filter((g) => g.level === 'weekly' || g.level === 'monthly');
    }
    if (activeLevel === 'weekly') {
      return goals.filter((g) => g.level === 'monthly');
    }
    return [];
  }, [goals, activeLevel]);

  const filteredGoals = useMemo(() => {
    return goals.filter((g) => {
      if (g.level !== activeLevel) return false;
      if (activeLevel === 'daily') {
        if (dayFilter === 'today') {
          return !g.target_date || g.target_date === today.dateKey;
        }
        if (dayFilter === 'tomorrow') {
          return g.target_date === tomorrow.dateKey;
        }
      }
      return true;
    });
  }, [goals, activeLevel, dayFilter, today.dateKey, tomorrow.dateKey]);

  const goalById = useMemo(() => {
    const map = new Map<number, GoalItem>();
    for (const g of goals) map.set(g.id, g);
    return map;
  }, [goals]);

  const handleSaveGoal = async () => {
    const trimmed = goalTitle.trim();
    if (!trimmed) return;
    const targetDate =
      activeLevel === 'daily'
        ? dayFilter === 'tomorrow'
          ? tomorrow.dateKey
          : today.dateKey
        : null;

    if (editingGoalId) {
      await editGoal(editingGoalId, {
        title: trimmed,
        parent_goal_id: parentGoalId,
        target_date: targetDate,
      });
      setEditingGoalId(null);
      showToast('هدف ویرایش شد.');
    } else {
      await addGoal({
        title: trimmed,
        level: activeLevel,
        parent_goal_id: parentGoalId,
        target_date: targetDate,
      });
      showToast('هدف جدید اضافه شد.');
    }
    setGoalTitle('');
    setParentGoalId(null);
  };

  const handleAddQuickTask = async () => {
    const trimmed = taskTitle.trim();
    if (!trimmed) return;
    await addQuickTask(trimmed, taskPriority);
    setTaskTitle('');
    showToast('کار یهویی ثبت شد.');
  };

  return (
    <ScreenShell
      title="برنامه‌ریزی و تمرکز"
      subtitle={today.fullLabel}
      icon={<CalendarCheck2 size={20} className="text-[#38BDF8]" />}
      leftAction={
        <button
          type="button"
          onClick={() => navigate({ name: 'BrainDump' })}
          className="flex h-9 items-center gap-1.5 rounded-full border border-[#FBBF24]/25 bg-[#FBBF24]/[0.08] px-3 text-[11px] font-semibold text-[#FBBF24] transition hover:bg-[#FBBF24]/15 cursor-pointer"
        >
          <Brain size={14} />
          <span className="tnum">خلوت ذهن ({toPersianDigits(brainDumps.length)})</span>
        </button>
      }
      hasFloatingTabBar
    >
      {/* Goals Section */}
      <Card variant="highlight" className="flex flex-col gap-3.5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#F8FAFC]">اهداف من</h2>
          <span className="tnum text-[11px] text-[#94A3B8]">
            {toPersianDigits(filteredGoals.length)} مورد
          </span>
        </div>

        {/* Level Segmented Control */}
        <div className="mp-segmented grid grid-cols-3">
          {LEVEL_TABS.map((tab) => {
            const active = activeLevel === tab.key;
            const openCount = goals.filter(
              (g) => g.level === tab.key && g.status !== 'done'
            ).length;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  setActiveLevel(tab.key);
                  setParentGoalId(null);
                }}
                className={`tnum flex h-9 items-center justify-center rounded-[12px] text-[11px] font-bold transition cursor-pointer ${
                  active
                    ? 'bg-[#38BDF8] text-[#07101C]'
                    : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                {tab.label} ({toPersianDigits(openCount)})
              </button>
            );
          })}
        </div>

        {/* Today / Tomorrow Filter for Daily Goals */}
        {activeLevel === 'daily' && (
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                { key: 'today', label: 'امروز' },
                { key: 'tomorrow', label: 'برنامه فردا' },
                { key: 'all', label: 'همه روزانه' },
              ] as const
            ).map((f) => (
              <button
                key={f.key}
                type="button"
                onClick={() => setDayFilter(f.key)}
                className={`h-9 rounded-[12px] border text-[11px] font-semibold transition cursor-pointer ${
                  dayFilter === f.key
                    ? 'border-[#38BDF8]/40 bg-[#38BDF8]/12 text-[#38BDF8]'
                    : 'border-white/[0.06] bg-[#0D111D] text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        )}

        {/* Add / Edit Goal Input */}
        <div className="flex flex-col gap-2">
          <div className="flex gap-2">
            <input
              type="text"
              value={goalTitle}
              onChange={(e) => setGoalTitle(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSaveGoal()}
              placeholder={
                editingGoalId
                  ? 'ویرایش عنوان هدف...'
                  : activeLevel === 'daily' && dayFilter === 'tomorrow'
                  ? 'هدف برای برنامه فردا...'
                  : 'عنوان هدف جدید...'
              }
              className="mp-input flex-1"
            />
            <button
              type="button"
              onClick={handleSaveGoal}
              aria-label={editingGoalId ? 'ذخیره هدف' : 'افزودن هدف'}
              className="flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-[14px] bg-[#38BDF8] text-[#07101C] transition active:scale-95 cursor-pointer"
            >
              {editingGoalId ? <Check size={18} strokeWidth={2.5} /> : <Plus size={18} strokeWidth={2.5} />}
            </button>
          </div>

          {parentCandidates.length > 0 && (
            <select
              value={parentGoalId ?? ''}
              onChange={(e) =>
                setParentGoalId(e.target.value ? Number(e.target.value) : null)
              }
              className="mp-input !py-2.5 !text-xs text-[#94A3B8]"
            >
              <option value="">هدف مستقل (بدون والد)</option>
              {parentCandidates.map((p) => (
                <option key={p.id} value={p.id}>
                  زیرمجموعه: {p.title}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Goals List */}
        {filteredGoals.length === 0 ? (
          <div className="rounded-[14px] bg-[#0D111D] py-5 text-center text-xs text-[#64748B]">
            در این بخش هنوز هدفی ثبت نشده است.
          </div>
        ) : (
          <div className="divide-y divide-white/[0.06] overflow-hidden rounded-[16px] border border-white/[0.06] bg-[#0D111D]">
            {filteredGoals.map((g) => {
              const parent = g.parent_goal_id
                ? goalById.get(g.parent_goal_id)
                : null;
              return (
                <div
                  key={g.id}
                  className="flex items-start justify-between gap-2.5 px-3 py-3"
                >
                  <button
                    type="button"
                    onClick={() => cycleGoal(g.id)}
                    className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center cursor-pointer"
                    title="تغییر وضعیت"
                  >
                    {g.status === 'done' ? (
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#34D399] text-[#07101C]">
                        <Check size={12} strokeWidth={3} />
                      </span>
                    ) : g.status === 'in_progress' ? (
                      <Clock size={18} className="text-[#FBBF24]" />
                    ) : (
                      <Circle size={18} className="text-[#64748B]" />
                    )}
                  </button>
                  <div className="min-w-0 flex-1">
                    <div
                      className={`text-[13px] font-semibold leading-5 ${
                        g.status === 'done'
                          ? 'line-through text-[#64748B]'
                          : 'text-[#F8FAFC]'
                      }`}
                    >
                      {g.title}
                    </div>
                    {parent && (
                      <div className="mt-0.5 text-[11px] text-[#38BDF8]">
                        ↳ زیرمجموعه: {parent.title}
                      </div>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingGoalId(g.id);
                        setGoalTitle(g.title);
                        setParentGoalId(g.parent_goal_id);
                      }}
                      aria-label="ویرایش"
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-[#94A3B8] transition hover:bg-white/[0.06] hover:text-[#38BDF8] cursor-pointer"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeGoal(g.id)}
                      aria-label="حذف"
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-[#64748B] transition hover:bg-[#F43F5E]/15 hover:text-[#FB7185] cursor-pointer"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {/* Quick Tasks Section */}
      <Card className="flex flex-col gap-3.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Zap size={16} className="text-[#34D399]" />
            <h2 className="text-sm font-bold text-[#F8FAFC]">کارهای یهویی</h2>
          </div>
          <span className="text-[11px] text-[#64748B]">
            مرتب‌شده بر اساس اهمیت
          </span>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex gap-2">
            <input
              type="text"
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddQuickTask()}
              placeholder="یه کار فوری که الان یادت افتاد..."
              className="mp-input flex-1"
            />
            <button
              type="button"
              onClick={handleAddQuickTask}
              aria-label="افزودن کار یهویی"
              className="flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-[14px] bg-[#34D399] text-[#07101C] transition active:scale-95 cursor-pointer"
            >
              <Plus size={18} strokeWidth={2.5} />
            </button>
          </div>

          <div className="mp-segmented grid grid-cols-3">
            {PRIORITY_OPTIONS.map((p) => {
              const active = taskPriority === p.key;
              return (
                <button
                  key={p.key}
                  type="button"
                  onClick={() => setTaskPriority(p.key)}
                  className="flex h-9 items-center justify-center gap-1.5 rounded-[12px] text-[11px] font-semibold transition cursor-pointer"
                  style={{
                    backgroundColor: active ? `${p.color}1F` : 'transparent',
                    color: active ? p.color : '#94A3B8',
                  }}
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: p.color }}
                  />
                  <span>اولویت {p.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {quickTasks.length === 0 ? (
          <div className="rounded-[14px] bg-[#0D111D] py-5 text-center text-xs text-[#64748B]">
            لیست کارهای یهویی خالی است.
          </div>
        ) : (
          <div className="divide-y divide-white/[0.06] overflow-hidden rounded-[16px] border border-white/[0.06] bg-[#0D111D]">
            {quickTasks.map((t) => {
              const pMeta = PRIORITY_OPTIONS.find((p) => p.key === t.priority);
              const done = t.status === 'done';
              return (
                <div
                  key={t.id}
                  className="flex items-center justify-between gap-2 px-3 py-2.5"
                >
                  <button
                    type="button"
                    onClick={() => toggleQuickTask(t.id)}
                    className="flex min-w-0 flex-1 items-center gap-2.5 py-0.5 text-right cursor-pointer"
                  >
                    <span
                      className="flex h-5 w-5 shrink-0 items-center justify-center rounded-[6px] border transition"
                      style={{
                        backgroundColor: done ? '#34D399' : 'transparent',
                        borderColor: done
                          ? '#34D399'
                          : pMeta?.color ?? '#64748B',
                      }}
                    >
                      {done && <Check size={12} color="#07101C" strokeWidth={3} />}
                    </span>
                    <span
                      className={`truncate text-[13px] font-medium ${
                        done ? 'line-through text-[#64748B]' : 'text-[#F8FAFC]'
                      }`}
                    >
                      {t.title}
                    </span>
                    {!done && pMeta && (
                      <span
                        className="shrink-0 text-[10px] font-semibold"
                        style={{ color: pMeta.color }}
                      >
                        · {pMeta.label}
                      </span>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => removeQuickTask(t.id)}
                    aria-label="حذف"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#64748B] transition hover:bg-[#F43F5E]/15 hover:text-[#FB7185] cursor-pointer"
                  >
                    <Trash2 size={14} />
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
