import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  History,
  Moon,
  SlidersHorizontal,
  Sun,
  Trash2,
} from 'lucide-react';
import { Card } from '../components/Card';
import { useToast } from '../components/FeedbackToast';
import { ScreenShell } from '../components/ScreenShell';
import { useDatabase } from '../db/DatabaseContext';
import {
  DayPeriodType,
  PolarisEntry,
  PolarisFieldAnswer,
  PolarisFieldTemplate,
} from '../db/types';
import { useNavigation } from '../navigation/NavigationContext';
import { getJalaliInfo, jalaliKeyToReadable, toPersianDigits } from '../utils/jalali';

interface EditableField {
  question: string;
  placeholder: string;
  answer: string;
}

function parseEntryAnswers(entry: PolarisEntry | undefined): PolarisFieldAnswer[] {
  if (!entry?.fields_data) return [];
  try {
    const parsed = JSON.parse(entry.fields_data);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function buildEditableFields(
  templates: PolarisFieldTemplate[],
  entry: PolarisEntry | undefined
): EditableField[] {
  const parsedAnswers = parseEntryAnswers(entry);
  const existingMap = new Map<string, string>();
  for (const f of parsedAnswers) {
    existingMap.set(f.question, f.answer);
  }
  const fields: EditableField[] = templates.map((tpl) => ({
    question: tpl.question,
    placeholder: tpl.placeholder ?? 'اینجا بنویس...',
    answer: existingMap.get(tpl.question) ?? '',
  }));
  const templateQuestions = new Set(templates.map((t) => t.question));
  for (const f of parsedAnswers) {
    if (!templateQuestions.has(f.question) && f.answer.trim()) {
      fields.push({
        question: f.question,
        placeholder: 'پاسخ ثبت‌شده',
        answer: f.answer,
      });
    }
  }
  return fields;
}

export const PolarisScreen: React.FC = () => {
  const { navigate } = useNavigation();
  const { polarisTemplates, polarisEntries, upsertPolaris, removePolaris } =
    useDatabase();
  const { showToast } = useToast();

  const [viewMode, setViewMode] = useState<'form' | 'history'>('form');
  const [period, setPeriod] = useState<DayPeriodType>(() =>
    new Date().getHours() >= 17 ? 'night' : 'morning'
  );
  const [dayOffset, setDayOffset] = useState(0);
  const [saving, setSaving] = useState(false);

  const selectedDateObj = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + dayOffset);
    return d;
  }, [dayOffset]);

  const selectedJalali = useMemo(
    () => getJalaliInfo(selectedDateObj),
    [selectedDateObj]
  );

  const morningTemplates = useMemo(
    () => polarisTemplates.filter((t) => t.type === 'morning' && t.is_active === 1),
    [polarisTemplates]
  );
  const nightTemplates = useMemo(
    () => polarisTemplates.filter((t) => t.type === 'night' && t.is_active === 1),
    [polarisTemplates]
  );

  const morningEntry = useMemo(
    () =>
      polarisEntries.find(
        (e) => e.date === selectedJalali.dateKey && e.type === 'morning'
      ),
    [polarisEntries, selectedJalali.dateKey]
  );
  const nightEntry = useMemo(
    () =>
      polarisEntries.find(
        (e) => e.date === selectedJalali.dateKey && e.type === 'night'
      ),
    [polarisEntries, selectedJalali.dateKey]
  );

  const [morningDraft, setMorningDraft] = useState<EditableField[]>([]);
  const [nightDraft, setNightDraft] = useState<EditableField[]>([]);

  useEffect(() => {
    setMorningDraft(buildEditableFields(morningTemplates, morningEntry));
  }, [morningTemplates, morningEntry]);

  useEffect(() => {
    setNightDraft(buildEditableFields(nightTemplates, nightEntry));
  }, [nightTemplates, nightEntry]);

  const activeDraft = period === 'morning' ? morningDraft : nightDraft;
  const setActiveDraft = period === 'morning' ? setMorningDraft : setNightDraft;

  const morningSummaryAnswers = useMemo(
    () => parseEntryAnswers(morningEntry).filter((f) => f.answer.trim()),
    [morningEntry]
  );

  const handleSave = async () => {
    if (saving) return;
    const answers: PolarisFieldAnswer[] = activeDraft.map((f) => ({
      question: f.question,
      answer: f.answer.trim(),
    }));
    if (answers.every((f) => !f.answer)) {
      showToast('حداقل به یک سوال پاسخ بده تا ثبت شود.');
      return;
    }
    setSaving(true);
    try {
      await upsertPolaris({
        date: selectedJalali.dateKey,
        type: period,
        answers,
      });
      showToast(
        period === 'morning'
          ? 'پولاریس صبح با موفقیت ذخیره شد.'
          : 'پولاریس شب با موفقیت ذخیره شد.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScreenShell
      title="قطب‌نمای پولاریس"
      subtitle={selectedJalali.fullLabel}
      icon={<Compass size={20} className="text-[#38BDF8]" />}
      leftAction={
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() =>
              navigate({
                name: 'PolarisFieldsManager',
                params: { initialType: period },
              })
            }
            className="flex h-9 items-center gap-1.5 rounded-full border border-[#38BDF8]/20 bg-[#38BDF8]/[0.08] px-3 text-[11px] font-semibold text-[#38BDF8] transition hover:bg-[#38BDF8]/15 cursor-pointer"
          >
            <SlidersHorizontal size={13} />
            <span>سوالات</span>
          </button>
          <button
            type="button"
            onClick={() =>
              setViewMode((v) => (v === 'form' ? 'history' : 'form'))
            }
            className="flex h-9 items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#121726] px-3 text-[11px] font-medium text-[#94A3B8] transition hover:text-[#F8FAFC] cursor-pointer"
          >
            <History size={13} />
            <span>{viewMode === 'form' ? 'تاریخچه' : 'فرم امروز'}</span>
          </button>
        </div>
      }
      hasFloatingTabBar
    >
      {viewMode === 'form' ? (
        <>
          {/* Day Navigator */}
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
                {selectedJalali.isToday ? 'امروز' : selectedJalali.shortLabel}
              </div>
              <div className="tnum text-[10px] font-medium text-[#38BDF8]">
                {selectedJalali.persianNumeric}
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

          {/* Morning / Night Segmented Control */}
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
              <span>پولاریس صبح</span>
              {morningEntry && <Check size={13} strokeWidth={2.5} />}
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
              <span>پولاریس شب</span>
              {nightEntry && <Check size={13} strokeWidth={2.5} />}
            </button>
          </div>

          {/* Morning Summary inside Night View */}
          {period === 'night' && morningSummaryAnswers.length > 0 && (
            <Card variant="subtle" className="flex flex-col gap-2.5 border-[#FBBF24]/20">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#FBBF24]">
                <Sun size={14} />
                <span>یادآوری پولاریس صبح همین روز</span>
              </div>
              <div className="divide-y divide-white/[0.05]">
                {morningSummaryAnswers.map((f, i) => (
                  <div key={i} className="py-1.5 first:pt-0 last:pb-0 text-xs leading-5">
                    <span className="text-[#94A3B8]">{f.question}: </span>
                    <span className="text-[#F8FAFC]">{f.answer}</span>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Questions Form */}
          <div className="flex flex-col gap-3">
            {activeDraft.map((field, idx) => (
              <Card key={`${period}-${idx}`} className="flex flex-col gap-2.5">
                <label className="text-[13px] font-bold leading-5 text-[#F8FAFC]">
                  <span
                    className="tnum ml-1.5"
                    style={{
                      color: period === 'morning' ? '#FBBF24' : '#38BDF8',
                    }}
                  >
                    {toPersianDigits(idx + 1)}.
                  </span>
                  {field.question}
                </label>
                <textarea
                  value={field.answer}
                  onChange={(e) => {
                    const val = e.target.value;
                    setActiveDraft((prev) =>
                      prev.map((item, i) =>
                        i === idx ? { ...item, answer: val } : item
                      )
                    );
                  }}
                  placeholder={field.placeholder}
                  rows={2}
                  className="mp-input min-h-[72px] resize-y text-sm leading-6"
                />
              </Card>
            ))}
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-[16px] text-sm font-bold text-[#07101C] transition active:scale-[0.98] disabled:opacity-50 cursor-pointer"
            style={{
              backgroundColor: period === 'morning' ? '#FBBF24' : '#38BDF8',
            }}
          >
            <Check size={18} strokeWidth={2.5} />
            <span>
              {saving
                ? 'در حال ذخیره...'
                : period === 'morning'
                ? 'ذخیره پولاریس صبح'
                : 'ذخیره پولاریس شب'}
            </span>
          </button>
        </>
      ) : (
        <div className="flex flex-col gap-3">
          {polarisEntries.length === 0 ? (
            <Card className="py-10 text-center text-xs text-[#64748B]">
              هنوز هیچ ثبت پولاریسی در تاریخچه وجود ندارد.
            </Card>
          ) : (
            polarisEntries.map((entry) => {
              const answers = parseEntryAnswers(entry).filter((f) =>
                f.answer.trim()
              );
              const isMorning = entry.type === 'morning';
              return (
                <Card key={entry.id} className="flex flex-col gap-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {isMorning ? (
                        <Sun size={15} className="text-[#FBBF24]" />
                      ) : (
                        <Moon size={15} className="text-[#38BDF8]" />
                      )}
                      <span
                        className="text-xs font-bold"
                        style={{ color: isMorning ? '#FBBF24' : '#38BDF8' }}
                      >
                        {isMorning ? 'پولاریس صبح' : 'پولاریس شب'}
                      </span>
                      <span className="text-[#64748B]">·</span>
                      <span className="tnum text-[11px] text-[#94A3B8]">
                        {jalaliKeyToReadable(entry.date)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await removePolaris(entry.id);
                        showToast('ثبت پولاریس حذف شد.');
                      }}
                      aria-label="حذف"
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-[#64748B] transition hover:bg-[#F43F5E]/15 hover:text-[#FB7185] cursor-pointer"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <div className="divide-y divide-white/[0.05] border-t border-white/[0.06] pt-2">
                    {answers.map((f, i) => (
                      <div key={i} className="py-1.5 first:pt-0 last:pb-0 text-xs leading-5">
                        <span className="text-[#94A3B8]">{f.question}: </span>
                        <span className="text-[#F8FAFC]">{f.answer}</span>
                      </div>
                    ))}
                  </div>
                </Card>
              );
            })
          )}
        </div>
      )}
    </ScreenShell>
  );
};
