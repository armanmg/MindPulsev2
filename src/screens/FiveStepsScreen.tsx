import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  History,
  Layers,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import { Card } from '../components/Card';
import { useToast } from '../components/FeedbackToast';
import { ScreenShell } from '../components/ScreenShell';
import { FIVE_STEPS_DEFINITION } from '../constants/methodologies';
import { useDatabase } from '../db/DatabaseContext';
import { FiveStepSession } from '../db/types';
import { useNavigation } from '../navigation/NavigationContext';
import { getJalaliInfo, parseSafeDate, toPersianDigits } from '../utils/jalali';

interface FiveStepsScreenProps {
  initialMode?: 'wizard' | 'history';
  initialTitle?: string;
  initialStep1?: string;
  linkedBadToGoodId?: number;
}

export const FiveStepsScreen: React.FC<FiveStepsScreenProps> = ({
  initialMode = 'wizard',
  initialTitle = '',
  initialStep1 = '',
  linkedBadToGoodId,
}) => {
  const { goBack } = useNavigation();
  const { fiveStepSessions, saveFiveStep, removeFiveStep } = useDatabase();
  const { showToast } = useToast();

  const [mode, setMode] = useState<'wizard' | 'history' | 'summary'>(initialMode);
  const [editingId, setEditingId] = useState<number | undefined>(undefined);
  const [stepIndex, setStepIndex] = useState<number>(initialTitle ? 1 : 0);
  const [title, setTitle] = useState(initialTitle);
  const [answers, setAnswers] = useState<string[]>([
    initialStep1,
    '',
    '',
    '',
    '',
  ]);
  const [saving, setSaving] = useState(false);
  const [viewingSession, setViewingSession] = useState<FiveStepSession | null>(
    null
  );

  const startFresh = () => {
    setEditingId(undefined);
    setTitle('');
    setAnswers(['', '', '', '', '']);
    setStepIndex(0);
    setMode('wizard');
  };

  const startEdit = (session: FiveStepSession) => {
    setEditingId(session.id);
    setTitle(session.title);
    setAnswers([
      session.step1_answer,
      session.step2_answer,
      session.step3_answer,
      session.step4_answer,
      session.step5_answer,
    ]);
    setStepIndex(1);
    setMode('wizard');
  };

  const currentDef =
    stepIndex >= 1 && stepIndex <= 5
      ? FIVE_STEPS_DEFINITION[stepIndex - 1]
      : null;

  const canNext = useMemo(() => {
    if (stepIndex === 0) return title.trim().length > 0;
    if (stepIndex >= 1 && stepIndex <= 5) {
      return answers[stepIndex - 1].trim().length > 0;
    }
    return false;
  }, [stepIndex, title, answers]);

  const handleSave = async () => {
    if (saving || !title.trim()) return;
    setSaving(true);
    try {
      const saved = await saveFiveStep({
        id: editingId,
        title: title.trim(),
        step1_answer: answers[0].trim(),
        step2_answer: answers[1].trim(),
        step3_answer: answers[2].trim(),
        step4_answer: answers[3].trim(),
        step5_answer: answers[4].trim(),
        linkToBadToGoodId: linkedBadToGoodId ?? null,
      });
      setViewingSession(saved);
      setMode('summary');
      showToast('جلسه ۵ مرحله با موفقیت ذخیره شد.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    await removeFiveStep(id);
    if (viewingSession?.id === id) {
      setViewingSession(null);
      setMode('history');
    }
    showToast('جلسه حذف شد.');
  };

  return (
    <ScreenShell
      title="۵ مرحله حل مسئله"
      icon={<Layers size={19} className="text-[#38BDF8]" />}
      onBack={goBack}
      leftAction={
        <button
          type="button"
          onClick={() =>
            mode === 'history' ? startFresh() : setMode('history')
          }
          className="flex h-9 items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#121726] px-3 text-[11px] font-medium text-[#94A3B8] transition hover:text-[#F8FAFC] cursor-pointer"
        >
          {mode === 'history' ? (
            <>
              <Plus size={14} />
              <span>جلسه جدید</span>
            </>
          ) : (
            <>
              <History size={14} />
              <span className="tnum">تاریخچه ({toPersianDigits(fiveStepSessions.length)})</span>
            </>
          )}
        </button>
      }
      footer={
        mode === 'wizard' ? (
          <div className="flex items-center gap-2">
            {stepIndex > 0 && (
              <button
                type="button"
                onClick={() => setStepIndex((s) => s - 1)}
                className="flex h-12 items-center justify-center gap-1 rounded-[14px] border border-white/[0.08] bg-[#0D111D] px-4 text-xs font-medium text-[#94A3B8] hover:text-[#F8FAFC] cursor-pointer"
              >
                <ArrowRight size={15} />
                <span>قبلی</span>
              </button>
            )}
            {stepIndex < 5 ? (
              <button
                type="button"
                disabled={!canNext}
                onClick={() => setStepIndex((s) => s + 1)}
                className="flex h-12 flex-1 items-center justify-center gap-1.5 rounded-[14px] bg-[#38BDF8] text-sm font-bold text-[#07101C] transition active:scale-[0.98] disabled:opacity-40 cursor-pointer"
              >
                <span>{stepIndex === 0 ? 'شروع مرحله ۱' : 'مرحله بعدی'}</span>
                <ArrowLeft size={16} />
              </button>
            ) : (
              <button
                type="button"
                disabled={!canNext || saving}
                onClick={handleSave}
                className="flex h-12 flex-1 items-center justify-center gap-1.5 rounded-[14px] bg-[#34D399] text-sm font-bold text-[#07101C] transition active:scale-[0.98] disabled:opacity-40 cursor-pointer"
              >
                <Check size={17} strokeWidth={2.5} />
                <span>{saving ? 'در حال ذخیره...' : 'تکمیل و ثبت ۵ مرحله'}</span>
              </button>
            )}
          </div>
        ) : undefined
      }
    >
      {mode === 'wizard' && (
        <>
          {/* Progress Bar */}
          <div className="flex items-center gap-1.5">
            {[0, 1, 2, 3, 4, 5].map((idx) => (
              <div
                key={idx}
                className="h-1.5 flex-1 rounded-full transition-colors duration-200"
                style={{
                  backgroundColor:
                    idx <= stepIndex ? '#38BDF8' : 'rgba(255,255,255,0.08)',
                }}
              />
            ))}
          </div>

          {stepIndex === 0 ? (
            <Card variant="highlight" className="flex flex-col gap-3">
              <span className="text-[11px] font-semibold text-[#38BDF8]">
                موضوع جلسه
              </span>
              <h2 className="text-base font-bold text-[#F8FAFC]">
                روی چه موضوع یا مسئله‌ای می‌خوای کار کنی؟
              </h2>
              <p className="text-xs leading-5 text-[#94A3B8]">
                یک عنوان کوتاه و شفاف انتخاب کن تا در ۵ مرحله دقیق، ذهنت رو به
                اطمینان و رهاسازی برسونیم.
              </p>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="مثلاً: پیدا کردن فرصت شغلی عالی / آرامش در رابطه..."
                maxLength={140}
                className="mp-input"
              />
            </Card>
          ) : (
            currentDef && (
              <Card variant="highlight" className="flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="tnum font-bold text-[#38BDF8]">
                    مرحله {toPersianDigits(currentDef.step)} از ۵
                  </span>
                  <span className="max-w-[60%] truncate text-[#94A3B8]">
                    {title}
                  </span>
                </div>
                <h2 className="text-base font-bold text-[#F8FAFC]">
                  {currentDef.title}
                </h2>
                <p className="rounded-[14px] bg-[#0D111D] p-3 text-xs leading-6 text-[#94A3B8]">
                  {currentDef.prompt}
                </p>
                <textarea
                  value={answers[stepIndex - 1]}
                  onChange={(e) => {
                    const val = e.target.value;
                    setAnswers((prev) => {
                      const next = [...prev];
                      next[stepIndex - 1] = val;
                      return next;
                    });
                  }}
                  placeholder="اینجا با آرامش و جزئیات بنویس..."
                  rows={6}
                  className="mp-input min-h-[150px] resize-y leading-6"
                />
              </Card>
            )
          )}
        </>
      )}

      {mode === 'summary' && viewingSession && (
        <div className="flex flex-col gap-3">
          <Card variant="highlight" className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span className="font-semibold text-[#34D399]">✓ تکمیل شده</span>
              <span className="text-[#94A3B8]">
                {getJalaliInfo(parseSafeDate(viewingSession.created_at)).fullLabel}
              </span>
            </div>
            <h2 className="text-base font-bold text-[#F8FAFC]">
              {viewingSession.title}
            </h2>
            <div className="mt-1 flex gap-2">
              <button
                type="button"
                onClick={() => startEdit(viewingSession)}
                className="flex h-9 items-center gap-1.5 rounded-[11px] border border-[#38BDF8]/25 bg-[#38BDF8]/10 px-3 text-xs font-semibold text-[#38BDF8] cursor-pointer"
              >
                <Pencil size={13} />
                <span>ویرایش</span>
              </button>
              <button
                type="button"
                onClick={startFresh}
                className="flex h-9 items-center gap-1.5 rounded-[11px] bg-[#38BDF8] px-3 text-xs font-bold text-[#07101C] cursor-pointer"
              >
                <Plus size={14} />
                <span>جلسه جدید</span>
              </button>
            </div>
          </Card>

          {FIVE_STEPS_DEFINITION.map((def, i) => {
            const ans = [
              viewingSession.step1_answer,
              viewingSession.step2_answer,
              viewingSession.step3_answer,
              viewingSession.step4_answer,
              viewingSession.step5_answer,
            ][i];
            return (
              <Card key={def.step} className="flex flex-col gap-1.5">
                <div className="tnum text-xs font-bold text-[#38BDF8]">
                  {toPersianDigits(def.step)}. {def.title}
                </div>
                <p className="whitespace-pre-wrap text-xs leading-6 text-[#F8FAFC]">
                  {ans || '—'}
                </p>
              </Card>
            );
          })}
        </div>
      )}

      {mode === 'history' && (
        <div className="flex flex-col gap-2.5">
          {fiveStepSessions.length === 0 ? (
            <Card className="py-10 text-center">
              <p className="text-sm text-[#94A3B8]">
                هنوز هیچ جلسه ۵ مرحله‌ای ثبت نشده است.
              </p>
              <button
                type="button"
                onClick={startFresh}
                className="mt-3.5 inline-flex h-10 items-center gap-1.5 rounded-[13px] bg-[#38BDF8] px-4 text-xs font-bold text-[#07101C] cursor-pointer"
              >
                <Plus size={15} />
                <span>شروع اولین جلسه</span>
              </button>
            </Card>
          ) : (
            fiveStepSessions.map((s) => (
              <Card key={s.id} className="flex items-start justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setViewingSession(s);
                    setMode('summary');
                  }}
                  className="min-w-0 flex-1 text-right cursor-pointer"
                >
                  <div className="text-sm font-bold text-[#F8FAFC]">
                    {s.title}
                  </div>
                  <div className="mt-1 text-[11px] font-medium text-[#38BDF8]">
                    {getJalaliInfo(parseSafeDate(s.created_at)).fullLabel}
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-[#94A3B8]">
                    {s.step1_answer}
                  </p>
                </button>
                <div className="flex shrink-0 items-center gap-0.5">
                  <button
                    type="button"
                    onClick={() => startEdit(s)}
                    aria-label="ویرایش"
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-[#94A3B8] hover:bg-white/[0.06] hover:text-[#38BDF8] cursor-pointer"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(s.id)}
                    aria-label="حذف"
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-[#64748B] hover:bg-[#F43F5E]/15 hover:text-[#FB7185] cursor-pointer"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </Card>
            ))
          )}
        </div>
      )}
    </ScreenShell>
  );
};
