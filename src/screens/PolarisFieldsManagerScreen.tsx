import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Moon,
  Pencil,
  Plus,
  RotateCcw,
  Sun,
  Trash2,
} from 'lucide-react';
import { Card } from '../components/Card';
import { useToast } from '../components/FeedbackToast';
import { ScreenShell } from '../components/ScreenShell';
import { useDatabase } from '../db/DatabaseContext';
import { DayPeriodType } from '../db/types';
import { useNavigation } from '../navigation/NavigationContext';

interface PolarisFieldsManagerScreenProps {
  initialType?: DayPeriodType;
}

export const PolarisFieldsManagerScreen: React.FC<
  PolarisFieldsManagerScreenProps
> = ({ initialType = 'morning' }) => {
  const { goBack } = useNavigation();
  const {
    polarisTemplates,
    addPolarisField,
    editPolarisField,
    removePolarisField,
    movePolarisField,
    resetPolarisFields,
  } = useDatabase();
  const { showToast } = useToast();

  const [period, setPeriod] = useState<DayPeriodType>(initialType);
  const [question, setQuestion] = useState('');
  const [placeholder, setPlaceholder] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);

  const list = useMemo(
    () => polarisTemplates.filter((t) => t.type === period),
    [polarisTemplates, period]
  );

  const handleSave = async () => {
    const q = question.trim();
    if (!q) return;
    if (editingId) {
      await editPolarisField(editingId, q, placeholder.trim() || null);
      setEditingId(null);
      showToast('سوال پولاریس ویرایش شد.');
    } else {
      await addPolarisField({
        type: period,
        question: q,
        placeholder: placeholder.trim() || null,
      });
      showToast('سوال جدید به پولاریس اضافه شد.');
    }
    setQuestion('');
    setPlaceholder('');
  };

  return (
    <ScreenShell
      title="مدیریت فیلدهای پولاریس"
      onBack={goBack}
      leftAction={
        <button
          type="button"
          onClick={async () => {
            await resetPolarisFields(period);
            showToast('سوالات پیش‌فرض بازگردانی شدند.');
          }}
          className="flex h-9 items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#121726] px-3 text-[11px] font-medium text-[#94A3B8] hover:text-[#F8FAFC] cursor-pointer"
        >
          <RotateCcw size={13} />
          <span>پیش‌فرض</span>
        </button>
      }
    >
      <div className="mp-segmented grid grid-cols-2">
        <button
          type="button"
          onClick={() => {
            setPeriod('morning');
            setEditingId(null);
            setQuestion('');
            setPlaceholder('');
          }}
          className={`flex h-10 items-center justify-center gap-1.5 rounded-[12px] text-xs font-bold transition cursor-pointer ${
            period === 'morning'
              ? 'bg-[#FBBF24]/15 text-[#FBBF24] ring-1 ring-[#FBBF24]/35'
              : 'text-[#94A3B8] hover:text-[#F8FAFC]'
          }`}
        >
          <Sun size={15} />
          <span>سوالات صبح</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setPeriod('night');
            setEditingId(null);
            setQuestion('');
            setPlaceholder('');
          }}
          className={`flex h-10 items-center justify-center gap-1.5 rounded-[12px] text-xs font-bold transition cursor-pointer ${
            period === 'night'
              ? 'bg-[#38BDF8]/15 text-[#38BDF8] ring-1 ring-[#38BDF8]/35'
              : 'text-[#94A3B8] hover:text-[#F8FAFC]'
          }`}
        >
          <Moon size={15} />
          <span>سوالات شب</span>
        </button>
      </div>

      <Card variant="highlight" className="flex flex-col gap-2.5">
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="متن سوال پولاریس..."
          className="mp-input"
        />
        <input
          type="text"
          value={placeholder}
          onChange={(e) => setPlaceholder(e.target.value)}
          placeholder="متن راهنمای داخل کادر (اختیاری)..."
          className="mp-input"
        />
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleSave}
            className="flex h-11 flex-1 items-center justify-center gap-1.5 rounded-[14px] bg-[#38BDF8] text-xs font-bold text-[#07101C] cursor-pointer"
          >
            {editingId ? <Check size={15} strokeWidth={2.5} /> : <Plus size={15} strokeWidth={2.5} />}
            <span>{editingId ? 'ذخیره ویرایش' : 'افزودن سوال'}</span>
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setQuestion('');
                setPlaceholder('');
              }}
              className="rounded-[14px] border border-white/[0.08] bg-[#0D111D] px-3.5 text-xs text-[#94A3B8] cursor-pointer"
            >
              انصراف
            </button>
          )}
        </div>
      </Card>

      <div className="divide-y divide-white/[0.06] overflow-hidden rounded-[22px] border border-white/[0.07] bg-[#121726]">
        {list.map((tpl, idx) => (
          <div key={tpl.id} className="flex items-center justify-between gap-2 px-4 py-3.5">
            <div className="min-w-0 flex-1">
              <div className="text-xs font-bold text-[#F8FAFC]">
                {tpl.question}
              </div>
              {tpl.placeholder && (
                <div className="mt-0.5 text-[11px] text-[#64748B]">
                  {tpl.placeholder}
                </div>
              )}
            </div>
            <div className="flex shrink-0 items-center gap-0.5">
              <button
                type="button"
                disabled={idx === 0}
                onClick={() => movePolarisField(tpl.id, 'up')}
                aria-label="بالا"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#94A3B8] hover:bg-white/[0.06] disabled:opacity-25 cursor-pointer"
              >
                <ArrowUp size={14} />
              </button>
              <button
                type="button"
                disabled={idx === list.length - 1}
                onClick={() => movePolarisField(tpl.id, 'down')}
                aria-label="پایین"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#94A3B8] hover:bg-white/[0.06] disabled:opacity-25 cursor-pointer"
              >
                <ArrowDown size={14} />
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditingId(tpl.id);
                  setQuestion(tpl.question);
                  setPlaceholder(tpl.placeholder ?? '');
                }}
                aria-label="ویرایش"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#38BDF8] hover:bg-[#38BDF8]/10 cursor-pointer"
              >
                <Pencil size={14} />
              </button>
              <button
                type="button"
                onClick={async () => {
                  await removePolarisField(tpl.id);
                  showToast('سوال حذف شد.');
                }}
                aria-label="حذف"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#FB7185] hover:bg-[#F43F5E]/10 cursor-pointer"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </ScreenShell>
  );
};
