import React, { useMemo, useState } from 'react';
import { Check, Pencil, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { Card } from '../components/Card';
import { useToast } from '../components/FeedbackToast';
import { ScreenShell } from '../components/ScreenShell';
import { MOOD_OPTIONS } from '../constants/methodologies';
import { useDatabase } from '../db/DatabaseContext';
import { MoodType } from '../db/types';
import { useNavigation } from '../navigation/NavigationContext';

export const ClicheManagerScreen: React.FC = () => {
  const { goBack } = useNavigation();
  const {
    clicheResponses,
    addCliche,
    editCliche,
    removeCliche,
    resetMoodCliches,
  } = useDatabase();
  const { showToast } = useToast();

  const [selectedMood, setSelectedMood] = useState<MoodType>('good');
  const [text, setText] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);

  const items = useMemo(
    () => clicheResponses.filter((c) => c.mood === selectedMood),
    [clicheResponses, selectedMood]
  );

  const handleSave = async () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    if (editingId) {
      await editCliche(editingId, trimmed);
      setEditingId(null);
      showToast('جمله حمایتی ویرایش شد.');
    } else {
      await addCliche(selectedMood, trimmed);
      showToast('جمله جدید اضافه شد.');
    }
    setText('');
  };

  return (
    <ScreenShell
      title="مدیریت پاسخ‌های کلیشه‌ای"
      onBack={goBack}
      leftAction={
        <button
          type="button"
          onClick={async () => {
            await resetMoodCliches(selectedMood);
            showToast('جملات پیش‌فرض این حالت بازگردانی شدند.');
          }}
          className="flex h-9 items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#121726] px-3 text-[11px] font-medium text-[#94A3B8] hover:text-[#F8FAFC] cursor-pointer"
        >
          <RotateCcw size={13} />
          <span>پیش‌فرض</span>
        </button>
      }
    >
      <div className="grid grid-cols-4 gap-2">
        {MOOD_OPTIONS.map((m) => {
          const active = selectedMood === m.key;
          return (
            <button
              key={m.key}
              type="button"
              onClick={() => {
                setSelectedMood(m.key);
                setEditingId(null);
                setText('');
              }}
              className="flex flex-col items-center gap-1 rounded-[16px] border py-2.5 transition cursor-pointer"
              style={{
                borderColor: active ? m.color : 'rgba(255,255,255,0.07)',
                backgroundColor: active ? m.bgColor : '#121726',
                color: active ? m.color : '#94A3B8',
              }}
            >
              <span className="text-xl">{m.emoji}</span>
              <span className="text-[11px] font-bold">{m.shortLabel}</span>
            </button>
          );
        })}
      </div>

      <Card variant="highlight" className="flex flex-col gap-2.5">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSave()}
          placeholder="جمله حمایتی یا یادآوری جدید برای این حالت..."
          className="mp-input"
        />
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleSave}
            className="flex h-11 flex-1 items-center justify-center gap-1.5 rounded-[14px] bg-[#38BDF8] text-xs font-bold text-[#07101C] cursor-pointer"
          >
            {editingId ? <Check size={15} strokeWidth={2.5} /> : <Plus size={15} strokeWidth={2.5} />}
            <span>{editingId ? 'ذخیره ویرایش' : 'افزودن جمله'}</span>
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setText('');
              }}
              className="rounded-[14px] border border-white/[0.08] bg-[#0D111D] px-3.5 text-xs text-[#94A3B8] cursor-pointer"
            >
              انصراف
            </button>
          )}
        </div>
      </Card>

      <div className="divide-y divide-white/[0.06] overflow-hidden rounded-[22px] border border-white/[0.07] bg-[#121726]">
        {items.map((item) => (
          <div key={item.id} className="flex items-center justify-between gap-2 px-4 py-3.5">
            <span className="flex-1 text-xs leading-5 text-[#F8FAFC]">
              {item.text}
            </span>
            <div className="flex shrink-0 items-center gap-0.5">
              <button
                type="button"
                onClick={() => {
                  setEditingId(item.id);
                  setText(item.text);
                }}
                aria-label="ویرایش"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#38BDF8] hover:bg-[#38BDF8]/10 cursor-pointer"
              >
                <Pencil size={14} />
              </button>
              <button
                type="button"
                onClick={async () => {
                  await removeCliche(item.id);
                  showToast('جمله حذف شد.');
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
