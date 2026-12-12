import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  History,
  Layers,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { Card } from '../components/Card';
import { useToast } from '../components/FeedbackToast';
import { ScreenShell } from '../components/ScreenShell';
import { BAD_TO_GOOD_DEFINITION } from '../constants/methodologies';
import { useDatabase } from '../db/DatabaseContext';
import { BadToGoodTrick } from '../db/types';
import { useNavigation } from '../navigation/NavigationContext';
import { getJalaliInfo, parseSafeDate, toPersianDigits } from '../utils/jalali';

interface BadToGoodScreenProps {
  initialMode?: 'wizard' | 'history';
}

export const BadToGoodScreen: React.FC<BadToGoodScreenProps> = ({
  initialMode = 'wizard',
}) => {
  const { goBack, navigate } = useNavigation();
  const { badToGoodTricks, saveBadToGood, removeBadToGood } = useDatabase();
  const { showToast } = useToast();

  const [mode, setMode] = useState<'wizard' | 'history' | 'summary'>(initialMode);
  const [editingId, setEditingId] = useState<number | undefined>(undefined);
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [title, setTitle] = useState('');
  const [answers, setAnswers] = useState<string[]>([
    '',
    '',
    '',
    '',
    'خیر، تغییر تونل ذهنی در این لحظه برایم کافی است.',
  ]);
  const [needsFiveSteps, setNeedsFiveSteps] = useState(false);
  const [saving, setSaving] = useState(false);
  const [viewingTrick, setViewingTrick] = useState<BadToGoodTrick | null>(null);

  const startFresh = () => {
    setEditingId(undefined);
    setTitle('');
    setAnswers([
      '',
      '',
      '',
      '',
      'خیر، تغییر تونل ذهنی در این لحظه برایم کافی است.',
    ]);
    setNeedsFiveSteps(false);
    setStepIndex(0);
    setMode('wizard');
  };

  const startEdit = (trick: BadToGoodTrick) => {
    setEditingId(trick.id);
    setTitle(trick.title);
    setAnswers([
      trick.step1_answer,
      trick.step2_answer,
      trick.step3_answer,
      trick.step4_answer,
      trick.step5_answer,
    ]);
    setNeedsFiveSteps(trick.needs_five_steps === 1);
    setStepIndex(1);
    setMode('wizard');
  };

  const currentDef =
    stepIndex >= 1 && stepIndex <= 5
      ? BAD_TO_GOOD_DEFINITION[stepIndex - 1]
      : null;

  const canProceed = useMemo(() => {
    if (stepIndex === 0) return title.trim().length > 0;
    if (stepIndex >= 1 && stepIndex <= 5) {
      return answers[stepIndex - 1].trim().length > 0;
    }
    return false;
  }, [stepIndex, title, answers]);

  const handleSave = async (openFiveStepsAfter = false) => {
    if (saving || !title.trim()) return;
    setSaving(true);
    try {
      const saved = await saveBadToGood({
        id: editingId,
        title: title.trim(),
        step1_answer: answers[0].trim(),
        step2_answer: answers[1].trim(),
        step3_answer: answers[2].trim(),
        step4_answer: answers[3].trim(),
        step5_answer: answers[4].trim(),
        needs_five_steps: needsFiveSteps || openFiveStepsAfter,
      });
      showToast('تریک بدتوگود ذخیره شد.');
      if (openFiveStepsAfter) {
        navigate({
          name: 'FiveSteps',
          params: {
            initialMode: 'wizard',
            initialTitle: saved.title,
            initialStep1: saved.step2_answer,
            linkedBadToGoodId: saved.id,
          },
        });
      } else {
        setViewingTrick(saved);
        setMode('summary');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    await removeBadToGood(id);
    if (viewingTrick?.id === id) {
      setViewingTrick(null);
      setMode('history');
    }
    showToast('تریک حذف شد.');
  };

  return (
    <ScreenShell
      title="تریک بدتوگود"
      icon={<RefreshCw size={19} className="text-[#FB7185]" />}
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
              <span>تریک جدید</span>
            </>
          ) : (
            <>
              <History size={14} />
              <span className="tnum">تاریخچه ({toPersianDigits(badToGoodTricks.length)})</span>
            </>
          )}
        </button>
      }
      footer={
        mode === 'wizard' ? (
          <div className="flex flex-col gap-2">
            {stepIndex === 5 && needsFiveSteps && (
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSave(true)}
                className="flex h-11 w-full items-center justify-center gap-1.5 rounded-[14px] bg-[#38BDF8] text-xs font-bold text-[#07101C] cursor-pointer"
              >
                <Layers size={16} />
                <span>ذخیره و انتقال مستقیم به ۵ مرحله حل مسئله</span>
              </button>
            )}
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
                  disabled={!canProceed}
                  onClick={() => setStepIndex((s) => s + 1)}
                  className="flex h-12 flex-1 items-center justify-center gap-1.5 rounded-[14px] bg-[#FB7185] text-sm font-bold text-[#07101C] transition active:scale-[0.98] disabled:opacity-40 cursor-pointer"
                >
                  <span>{stepIndex === 0 ? 'شروع مرحله ۱' : 'مرحله بعدی'}</span>
                  <ArrowLeft size={16} />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={!canProceed || saving}
                  onClick={() => handleSave(false)}
                  className="flex h-12 flex-1 items-center justify-center gap-1.5 rounded-[14px] bg-[#34D399] text-sm font-bold text-[#07101C] transition active:scale-[0.98] disabled:opacity-40 cursor-pointer"
                >
                  <Check size={17} strokeWidth={2.5} />
                  <span>{saving ? 'در حال ذخیره...' : 'تکمیل و ذخیره تریک'}</span>
                </button>
              )}
            </div>
          </div>
        ) : undefined
      }
    >
      {mode === 'wizard' && (
        <>
          <div className="flex items-center gap-1.5">
            {[0, 1, 2, 3, 4, 5].map((idx) => (
              <div
                key={idx}
                className="h-1.5 flex-1 rounded-full transition-colors duration-200"
                style={{
                  backgroundColor:
                    idx <= stepIndex ? '#FB7185' : 'rgba(255,255,255,0.08)',
                }}
              />
            ))}
          </div>

          {stepIndex === 0 ? (
            <Card className="flex flex-col gap-3 border-[#FB7185]/25">
              <span className="text-[11px] font-semibold text-[#FB7185]">
                تغییر تونل واقعیت
              </span>
              <h2 className="text-base font-bold text-[#F8FAFC]">
                چه موقعیتی الان حالت رو خراب کرده؟
              </h2>
              <p className="text-xs leading-5 text-[#94A3B8]">
                عنوان کوتاهی براش بنویس تا با تریک بدتوگود وارد تونل واقعیت جدید
                بشیم.
              </p>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="مثلاً: استرس مالی / بحث با یک دوست..."
                maxLength={140}
                className="mp-input"
              />
            </Card>
          ) : (
            currentDef && (
              <Card className="flex flex-col gap-3 border-[#FB7185]/25">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="tnum font-bold text-[#FB7185]">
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

                {stepIndex === 5 && (
                  <div className="mp-segmented grid grid-cols-2">
                    <button
                      type="button"
                      onClick={() => {
                        setNeedsFiveSteps(true);
                        setAnswers((prev) => {
                          const next = [...prev];
                          next[4] = 'بله، می‌خواهم ۵ مرحله را روی این شرایط جدید انجام دهم.';
                          return next;
                        });
                      }}
                      className={`h-10 rounded-[12px] text-xs font-bold transition cursor-pointer ${
                        needsFiveSteps
                          ? 'bg-[#38BDF8]/15 text-[#38BDF8] ring-1 ring-[#38BDF8]/35'
                          : 'text-[#94A3B8]'
                      }`}
                    >
                      بله، نیاز به ۵ مرحله دارم
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setNeedsFiveSteps(false);
                        setAnswers((prev) => {
                          const next = [...prev];
                          next[4] = 'خیر، تغییر تونل ذهنی در این لحظه برایم کافی است.';
                          return next;
                        });
                      }}
                      className={`h-10 rounded-[12px] text-xs font-bold transition cursor-pointer ${
                        !needsFiveSteps
                          ? 'bg-[#34D399]/15 text-[#34D399] ring-1 ring-[#34D399]/35'
                          : 'text-[#94A3B8]'
                      }`}
                    >
                      خیر، همین کافیست
                    </button>
                  </div>
                )}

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
                  placeholder="اینجا بنویس..."
                  rows={5}
                  className="mp-input min-h-[135px] resize-y leading-6"
                />
              </Card>
            )
          )}
        </>
      )}

      {mode === 'summary' && viewingTrick && (
        <div className="flex flex-col gap-3">
          <Card className="flex flex-col gap-2.5 border-[#FB7185]/25">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold text-[#34D399]">✓ تونل جدید ثبت شد</span>
              <span className="text-[#94A3B8]">
                {getJalaliInfo(parseSafeDate(viewingTrick.created_at)).fullLabel}
              </span>
            </div>
            <h2 className="text-base font-bold text-[#F8FAFC]">
              {viewingTrick.title}
            </h2>
            <div className="mt-1 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  navigate({
                    name: 'FiveSteps',
                    params: {
                      initialMode: 'wizard',
                      initialTitle: viewingTrick.title,
                      initialStep1: viewingTrick.step2_answer,
                      linkedBadToGoodId: viewingTrick.id,
                    },
                  })
                }
                className="flex h-9 items-center gap-1.5 rounded-[11px] bg-[#38BDF8] px-3 text-xs font-bold text-[#07101C] cursor-pointer"
              >
                <Layers size={13} />
                <span>اتصال به ۵ مرحله</span>
              </button>
              <button
                type="button"
                onClick={() => startEdit(viewingTrick)}
                className="flex h-9 items-center gap-1.5 rounded-[11px] border border-white/[0.08] bg-[#0D111D] px-3 text-xs text-[#94A3B8] cursor-pointer"
              >
                <Pencil size={13} />
                <span>ویرایش</span>
              </button>
            </div>
          </Card>

          {BAD_TO_GOOD_DEFINITION.map((def, i) => {
            const ans = [
              viewingTrick.step1_answer,
              viewingTrick.step2_answer,
              viewingTrick.step3_answer,
              viewingTrick.step4_answer,
              viewingTrick.step5_answer,
            ][i];
            return (
              <Card key={def.step} className="flex flex-col gap-1.5">
                <div className="tnum text-xs font-bold text-[#FB7185]">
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
          {badToGoodTricks.length === 0 ? (
            <Card className="py-10 text-center">
              <p className="text-sm text-[#94A3B8]">
                هنوز هیچ تریک بدتوگودی ثبت نشده است.
              </p>
              <button
                type="button"
                onClick={startFresh}
                className="mt-3.5 inline-flex h-10 items-center gap-1.5 rounded-[13px] bg-[#FB7185] px-4 text-xs font-bold text-[#07101C] cursor-pointer"
              >
                <Plus size={15} />
                <span>شروع اولین تریک</span>
              </button>
            </Card>
          ) : (
            badToGoodTricks.map((t) => (
              <Card key={t.id} className="flex items-start justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setViewingTrick(t);
                    setMode('summary');
                  }}
                  className="min-w-0 flex-1 text-right cursor-pointer"
                >
                  <div className="text-sm font-bold text-[#F8FAFC]">{t.title}</div>
                  <div className="mt-1 text-[11px] font-medium text-[#FB7185]">
                    {getJalaliInfo(parseSafeDate(t.created_at)).fullLabel}
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-[#94A3B8]">
                    {t.step2_answer}
                  </p>
                </button>
                <div className="flex shrink-0 items-center gap-0.5">
                  <button
                    type="button"
                    onClick={() => startEdit(t)}
                    aria-label="ویرایش"
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-[#94A3B8] hover:bg-white/[0.06] hover:text-[#38BDF8] cursor-pointer"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(t.id)}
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
