import React, { useState } from 'react';
import { ArrowUpRight, Brain, Check, Pencil, Plus, Trash2 } from 'lucide-react';
import { Card } from '../components/Card';
import { useToast } from '../components/FeedbackToast';
import { ScreenShell } from '../components/ScreenShell';
import { useDatabase } from '../db/DatabaseContext';
import { useNavigation } from '../navigation/NavigationContext';
import { formatRelativeJalaliDateTime } from '../utils/jalali';

export const BrainDumpScreen: React.FC = () => {
  const { goBack } = useNavigation();
  const { brainDumps, saveBrainDump, removeBrainDump, addQuickTask } =
    useDatabase();
  const { showToast } = useToast();

  const [content, setContent] = useState('');
  const [editingId, setEditingId] = useState<number | undefined>(undefined);

  const handleSave = async () => {
    const trimmed = content.trim();
    if (!trimmed) return;
    await saveBrainDump({ id: editingId, content: trimmed });
    setContent('');
    setEditingId(undefined);
    showToast(editingId ? 'یادداشت ویرایش شد.' : 'در خلوت ذهن ثبت شد.');
  };

  const handleConvertToTask = async (text: string) => {
    const title = text.split('\n')[0].slice(0, 120);
    await addQuickTask(title, 'medium');
    showToast('به لیست کارهای یهویی اضافه شد.');
  };

  return (
    <ScreenShell
      title="خلوت کردن ذهن"
      subtitle="فضای آزاد بدون تاریخ انقضا"
      icon={<Brain size={19} className="text-[#FBBF24]" />}
      onBack={goBack}
    >
      <Card variant="highlight" className="flex flex-col gap-3">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="هر فکری، ایده‌ای یا نگرانی که تو سرت می‌چرخه رو همینجا خالی کن..."
          rows={4}
          className="mp-input min-h-[100px] resize-y leading-6"
        />
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleSave}
            className="flex h-11 flex-1 items-center justify-center gap-1.5 rounded-[14px] bg-[#FBBF24] text-xs font-bold text-[#07101C] transition active:scale-[0.98] cursor-pointer"
          >
            {editingId ? <Check size={16} strokeWidth={2.5} /> : <Plus size={16} strokeWidth={2.5} />}
            <span>{editingId ? 'ذخیره ویرایش' : 'ثبت در خلوت ذهن'}</span>
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(undefined);
                setContent('');
              }}
              className="rounded-[14px] border border-white/[0.08] bg-[#0D111D] px-3.5 text-xs text-[#94A3B8] cursor-pointer"
            >
              انصراف
            </button>
          )}
        </div>
      </Card>

      <div className="flex flex-col gap-2.5">
        {brainDumps.length === 0 ? (
          <Card className="py-10 text-center text-xs text-[#64748B]">
            ذهنت خلوته! هر زمان چیزی اومد تو سرت اینجا بنویس.
          </Card>
        ) : (
          brainDumps.map((item) => (
            <Card key={item.id} className="flex flex-col gap-2.5">
              <p className="whitespace-pre-wrap text-[13px] leading-6 text-[#F8FAFC]">
                {item.content}
              </p>
              <div className="flex items-center justify-between border-t border-white/[0.06] pt-2.5">
                <span className="tnum text-[11px] text-[#64748B]">
                  {formatRelativeJalaliDateTime(item.updated_at)}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleConvertToTask(item.content)}
                    className="flex h-8 items-center gap-1 rounded-[10px] border border-[#34D399]/25 bg-[#34D399]/10 px-2.5 text-[10px] font-semibold text-[#34D399] cursor-pointer"
                  >
                    <ArrowUpRight size={12} />
                    <span>تبدیل به کار یهویی</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(item.id);
                      setContent(item.content);
                    }}
                    aria-label="ویرایش"
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-[#94A3B8] hover:bg-white/[0.06] hover:text-[#38BDF8] cursor-pointer"
                  >
                    <Pencil size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeBrainDump(item.id)}
                    aria-label="حذف"
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-[#64748B] hover:bg-[#F43F5E]/15 hover:text-[#FB7185] cursor-pointer"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </ScreenShell>
  );
};
