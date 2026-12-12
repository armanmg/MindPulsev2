import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Mic,
  Moon,
  Music,
  Pencil,
  Plus,
  Square,
  Sun,
  Trash2,
  Upload,
  Volume2,
  X,
} from 'lucide-react';
import { Card } from '../components/Card';
import { useToast } from '../components/FeedbackToast';
import { ScreenShell } from '../components/ScreenShell';
import { useDatabase } from '../db/DatabaseContext';
import { DayPeriodType, RoutineItem } from '../db/types';
import { useNavigation } from '../navigation/NavigationContext';
import { audioService } from '../services/audioService';
import { extractAudioLabel } from '../services/audioTypes';

interface RoutineManagerScreenProps {
  initialType?: DayPeriodType;
}

export const RoutineManagerScreen: React.FC<RoutineManagerScreenProps> = ({
  initialType = 'morning',
}) => {
  const { goBack } = useNavigation();
  const { routines, addRoutine, editRoutine, removeRoutine, moveRoutine } =
    useDatabase();
  const { showToast } = useToast();

  const [period, setPeriod] = useState<DayPeriodType>(initialType);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [audioPath, setAudioPath] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [playingUri, setPlayingUri] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      audioService.stopPlayback().catch(() => {});
      audioService.cancelRecording().catch(() => {});
    };
  }, []);

  const list = useMemo(
    () => routines.filter((r) => r.type === period),
    [routines, period]
  );

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setDescription('');
    setAudioPath(null);
  };

  const handleStartEdit = (item: RoutineItem) => {
    setEditingId(item.id);
    setTitle(item.title);
    setDescription(item.description ?? '');
    setAudioPath(item.audio_file_path);
  };

  const handleSave = async () => {
    if (!title.trim()) {
      showToast('لطفاً عنوان روتین را بنویسید.');
      return;
    }
    if (editingId) {
      await editRoutine(editingId, {
        title: title.trim(),
        description: description.trim() || null,
        audio_file_path: audioPath,
      });
      showToast('آیتم روتین ویرایش شد.');
    } else {
      await addRoutine({
        type: period,
        title: title.trim(),
        description: description.trim() || null,
        audio_file_path: audioPath,
      });
      showToast('آیتم روتین اضافه شد.');
    }
    resetForm();
  };

  const handleRecordToggle = async () => {
    try {
      if (isRecording) {
        const res = await audioService.stopRecording();
        setIsRecording(false);
        setAudioPath(res.uri);
        showToast('صدا ضبط و پیوست شد.');
      } else {
        await audioService.startRecording();
        setIsRecording(true);
      }
    } catch (err) {
      setIsRecording(false);
      showToast(err instanceof Error ? err.message : 'خطا در دسترسی به میکروفون');
    }
  };

  const handleUploadAudio = async () => {
    try {
      const res = await audioService.pickAudioFile();
      if (res) {
        setAudioPath(res.uri);
        showToast(`فایل «${res.label}» پیوست شد.`);
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'خطا در انتخاب فایل صوتی');
    }
  };

  const handleSampleAudio = async () => {
    const res = await audioService.createSampleTone();
    setAudioPath(res.uri);
    showToast('زنگ آرامش‌بخش پیوست شد.');
  };

  const handlePlay = async (uri: string) => {
    if (playingUri === uri) {
      await audioService.stopPlayback();
      setPlayingUri(null);
      return;
    }
    try {
      setPlayingUri(uri);
      await audioService.playAudio(uri, () => setPlayingUri(null));
    } catch (err) {
      setPlayingUri(null);
      showToast(err instanceof Error ? err.message : 'خطا در پخش صدا');
    }
  };

  return (
    <ScreenShell title="مدیریت روتین‌ها" onBack={goBack}>
      <div className="mp-segmented grid grid-cols-2">
        <button
          type="button"
          onClick={() => {
            setPeriod('morning');
            resetForm();
          }}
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
          onClick={() => {
            setPeriod('night');
            resetForm();
          }}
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

      {/* Add / Edit Form */}
      <Card variant="highlight" className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#F8FAFC]">
            {editingId ? 'ویرایش آیتم روتین' : 'افزودن آیتم جدید'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-medium text-[#94A3B8] hover:text-[#F8FAFC] cursor-pointer"
            >
              انصراف
            </button>
          )}
        </div>

        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="عنوان روتین (مثلاً: ۱۰ دقیقه مدیتیشن یا گوش دادن به فایل صوتی)"
          className="mp-input"
        />

        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="توضیحات اختیاری..."
          rows={2}
          className="mp-input resize-none"
        />

        {/* Audio Attachment Controls */}
        <div className="flex flex-col gap-2.5 rounded-[14px] border border-white/[0.06] bg-[#0D111D] p-3">
          <span className="text-[11px] font-medium text-[#94A3B8]">
            پیوست صوتی (اختیاری — ضبط مستقیم یا انتخاب فایل)
          </span>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={handleRecordToggle}
              className={`flex h-9 items-center gap-1.5 rounded-[11px] border px-3 text-[11px] font-semibold transition cursor-pointer ${
                isRecording
                  ? 'border-[#FB7185] bg-[#FB7185]/18 text-[#FB7185]'
                  : 'border-[#38BDF8]/25 bg-[#38BDF8]/10 text-[#38BDF8]'
              }`}
            >
              {isRecording ? <Square size={12} /> : <Mic size={13} />}
              <span>{isRecording ? 'توقف ضبط' : 'ضبط صدا'}</span>
            </button>
            <button
              type="button"
              onClick={handleUploadAudio}
              className="flex h-9 items-center gap-1.5 rounded-[11px] border border-white/[0.08] bg-[#121726] px-3 text-[11px] font-medium text-[#F8FAFC] transition hover:border-white/[0.14] cursor-pointer"
            >
              <Upload size={13} />
              <span>آپلود صوت</span>
            </button>
            <button
              type="button"
              onClick={handleSampleAudio}
              className="flex h-9 items-center gap-1.5 rounded-[11px] border border-white/[0.08] bg-[#121726] px-3 text-[11px] font-medium text-[#94A3B8] transition hover:text-[#F8FAFC] cursor-pointer"
            >
              <Music size={13} />
              <span>زنگ نمونه</span>
            </button>
          </div>

          {audioPath && (
            <div className="flex items-center justify-between gap-2 rounded-[11px] bg-[#121726] px-3 py-2 text-[11px]">
              <button
                type="button"
                onClick={() => handlePlay(audioPath)}
                className="flex min-w-0 items-center gap-1.5 font-medium text-[#38BDF8] cursor-pointer"
              >
                {playingUri === audioPath ? (
                  <Square size={12} />
                ) : (
                  <Volume2 size={13} />
                )}
                <span className="truncate">{extractAudioLabel(audioPath)}</span>
              </button>
              <button
                type="button"
                onClick={() => setAudioPath(null)}
                aria-label="حذف صوت"
                className="text-[#FB7185] cursor-pointer"
              >
                <X size={14} />
              </button>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={handleSave}
          className="flex h-12 w-full items-center justify-center gap-1.5 rounded-[14px] bg-[#38BDF8] text-sm font-bold text-[#07101C] transition active:scale-[0.98] cursor-pointer"
        >
          {editingId ? <Check size={17} strokeWidth={2.5} /> : <Plus size={17} strokeWidth={2.5} />}
          <span>{editingId ? 'ذخیره تغییرات' : 'افزودن به روتین'}</span>
        </button>
      </Card>

      {/* Existing Routines */}
      <div className="divide-y divide-white/[0.06] overflow-hidden rounded-[22px] border border-white/[0.07] bg-[#121726]">
        {list.length === 0 ? (
          <div className="py-8 text-center text-xs text-[#64748B]">
            هنوز آیتمی برای این بخش ثبت نشده است.
          </div>
        ) : (
          list.map((item, idx) => (
            <div key={item.id} className="flex items-center justify-between gap-2 px-4 py-3.5">
              <div className="min-w-0 flex-1">
                <div className="text-sm font-semibold text-[#F8FAFC]">
                  {item.title}
                </div>
                {item.description && (
                  <div className="mt-0.5 text-xs text-[#94A3B8]">
                    {item.description}
                  </div>
                )}
                {item.audio_file_path && (
                  <button
                    type="button"
                    onClick={() => handlePlay(item.audio_file_path!)}
                    className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-[#38BDF8] cursor-pointer"
                  >
                    <Volume2 size={12} />
                    <span>{extractAudioLabel(item.audio_file_path)}</span>
                  </button>
                )}
              </div>
              <div className="flex shrink-0 items-center gap-0.5">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => moveRoutine(item.id, 'up')}
                  aria-label="بالا"
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-[#94A3B8] hover:bg-white/[0.06] disabled:opacity-25 cursor-pointer"
                >
                  <ArrowUp size={14} />
                </button>
                <button
                  type="button"
                  disabled={idx === list.length - 1}
                  onClick={() => moveRoutine(item.id, 'down')}
                  aria-label="پایین"
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-[#94A3B8] hover:bg-white/[0.06] disabled:opacity-25 cursor-pointer"
                >
                  <ArrowDown size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => handleStartEdit(item)}
                  aria-label="ویرایش"
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-[#38BDF8] hover:bg-[#38BDF8]/10 cursor-pointer"
                >
                  <Pencil size={14} />
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (item.audio_file_path) {
                      await audioService
                        .deleteAudioFile(item.audio_file_path)
                        .catch(() => {});
                    }
                    await removeRoutine(item.id);
                    showToast('آیتم روتین حذف شد.');
                  }}
                  aria-label="حذف"
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-[#FB7185] hover:bg-[#F43F5E]/10 cursor-pointer"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </ScreenShell>
  );
};
