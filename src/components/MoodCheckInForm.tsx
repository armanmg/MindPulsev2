import React, { useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import { MOOD_OPTIONS } from '../constants/methodologies';
import { useDatabase } from '../db/DatabaseContext';
import { MoodType } from '../db/types';
import { useToast } from './FeedbackToast';

interface MoodCheckInFormProps {
  initialMood?: MoodType | null;
  compact?: boolean;
  onSaved?: () => void;
  onManageCliches?: () => void;
}

export const MoodCheckInForm: React.FC<MoodCheckInFormProps> = ({
  initialMood = null,
  compact = false,
  onSaved,
  onManageCliches,
}) => {
  const { clicheResponses, addMood } = useDatabase();
  const { showToast } = useToast();

  const [selectedMood, setSelectedMood] = useState<MoodType | null>(initialMood);
  const [reason, setReason] = useState('');
  const [selectedCliche, setSelectedCliche] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const activeMoodMeta = useMemo(
    () => MOOD_OPTIONS.find((m) => m.key === selectedMood) ?? null,
    [selectedMood]
  );

  const moodCliches = useMemo(() => {
    if (!selectedMood) return [];
    return clicheResponses.filter((c) => c.mood === selectedMood);
  }, [clicheResponses, selectedMood]);

  const handleSelectMood = (mood: MoodType) => {
    setSelectedMood(mood);
    setSelectedCliche(null);
  };

  const handleSubmit = async () => {
    if (!selectedMood || saving) return;
    setSaving(true);
    try {
      await addMood({
        mood: selectedMood,
        reason,
        selected_cliche: selectedCliche,
      });
      const meta = MOOD_OPTIONS.find((m) => m.key === selectedMood);
      showToast(`${meta?.emoji ?? ''} حالتت ثبت شد`);
      setSelectedMood(null);
      setReason('');
      setSelectedCliche(null);
      onSaved?.();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-3.5">
      {/* 4 Tactile Mood Tiles */}
      <div className="grid grid-cols-4 gap-2">
        {MOOD_OPTIONS.map((item) => {
          const isSelected = selectedMood === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => handleSelectMood(item.key)}
              className="flex min-h-[76px] flex-col items-center justify-center gap-1.5 rounded-[16px] border px-1 py-2.5 transition duration-150 active:scale-95 cursor-pointer"
              style={{
                backgroundColor: isSelected ? item.bgColor : '#0D111D',
                borderColor: isSelected
                  ? item.color
                  : 'rgba(255, 255, 255, 0.065)',
              }}
            >
              <span className="text-[24px] leading-7">{item.emoji}</span>
              <span
                className="text-xs font-semibold whitespace-nowrap"
                style={{ color: isSelected ? item.color : '#94A3B8' }}
              >
                {item.shortLabel}
              </span>
            </button>
          );
        })}
      </div>

      {/* Expanded Details once a mood is chosen */}
      {selectedMood && activeMoodMeta && (
        <div className="mp-enter flex flex-col gap-3.5 border-t border-white/[0.06] pt-3.5">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-[#94A3B8]">
              دلیلش چیه؟ (اختیاری)
            </label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="هر دلیلی که الان تو ذهنت هست رو کوتاه بنویس..."
              maxLength={280}
              rows={2}
              className="mp-input min-h-[64px] resize-none text-sm leading-6"
            />
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-[#94A3B8]">
                یادآوری حمایتی این لحظه
              </span>
              {onManageCliches && (
                <button
                  type="button"
                  onClick={onManageCliches}
                  className="text-xs font-medium text-[#38BDF8] hover:underline cursor-pointer"
                >
                  ویرایش لیست
                </button>
              )}
            </div>

            {moodCliches.length === 0 ? (
              <p className="text-xs text-[#64748B]">
                یادآوری فعالی برای این حالت ثبت نشده است.
              </p>
            ) : (
              <div className="divide-y divide-white/[0.055] overflow-hidden rounded-[14px] border border-white/[0.06] bg-[#0D111D]">
                {moodCliches.map((item) => {
                  const chosen = selectedCliche === item.text;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() =>
                        setSelectedCliche((prev) =>
                          prev === item.text ? null : item.text
                        )
                      }
                      className="flex min-h-[44px] w-full items-center gap-2.5 px-3 py-2.5 text-right text-xs transition cursor-pointer"
                      style={{
                        backgroundColor: chosen
                          ? activeMoodMeta.bgColor
                          : 'transparent',
                        color: chosen ? '#F8FAFC' : '#94A3B8',
                      }}
                    >
                      <span
                        className="flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border"
                        style={{
                          backgroundColor: chosen
                            ? activeMoodMeta.color
                            : 'transparent',
                          borderColor: chosen
                            ? activeMoodMeta.color
                            : '#475569',
                        }}
                      >
                        {chosen && <Check size={11} color="#070B14" strokeWidth={3} />}
                      </span>
                      <span className="flex-1 leading-5">{item.text}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSubmit}
              disabled={saving}
              className="flex h-12 flex-1 items-center justify-center gap-2 rounded-[14px] text-sm font-bold text-[#070B14] transition active:scale-[0.98] disabled:opacity-60 cursor-pointer"
              style={{ backgroundColor: activeMoodMeta.color }}
            >
              <Check size={17} strokeWidth={2.6} />
              <span>
                {saving ? 'در حال ثبت...' : `ثبت «${activeMoodMeta.label}»`}
              </span>
            </button>
            {compact && (
              <button
                type="button"
                onClick={() => {
                  setSelectedMood(null);
                  setReason('');
                  setSelectedCliche(null);
                }}
                className="flex h-12 items-center justify-center rounded-[14px] border border-white/[0.07] bg-[#0D111D] px-4 text-xs font-medium text-[#94A3B8] hover:text-[#F8FAFC] cursor-pointer"
              >
                انصراف
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
