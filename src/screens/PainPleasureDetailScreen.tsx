import React, { useEffect, useState } from 'react';
import { Check, Pencil, Plus, Scale, Trash2 } from 'lucide-react';
import { Card } from '../components/Card';
import { useToast } from '../components/FeedbackToast';
import { ScreenShell } from '../components/ScreenShell';
import { useDatabase } from '../db/DatabaseContext';
import { useNavigation } from '../navigation/NavigationContext';
import { toPersianDigits } from '../utils/jalali';

const MIN_SLOTS = 10;

function padSlots(values: string[]): string[] {
  const copy = [...values];
  while (copy.length < MIN_SLOTS) {
    copy.push('');
  }
  return copy;
}

interface PainPleasureDetailScreenProps {
  decisionId?: number;
  initialTitle?: string;
}

export const PainPleasureDetailScreen: React.FC<PainPleasureDetailScreenProps> = ({
  decisionId: initialDecisionId,
  initialTitle = '',
}) => {
  const { goBack } = useNavigation();
  const { getPainPleasureDetail, savePainPleasure, removePainPleasure } =
    useDatabase();
  const { showToast } = useToast();

  const [decisionId, setDecisionId] = useState<number | undefined>(
    initialDecisionId
  );
  const [title, setTitle] = useState(initialTitle);
  const [pleasures, setPleasures] = useState<string[]>(() => padSlots([]));
  const [pains, setPains] = useState<string[]>(() => padSlots([]));
  const [isEditing, setIsEditing] = useState<boolean>(!initialDecisionId);
  const [loading, setLoading] = useState<boolean>(Boolean(initialDecisionId));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let mounted = true;
    if (!initialDecisionId) return;
    (async () => {
      const detail = await getPainPleasureDetail(initialDecisionId);
      if (mounted && detail) {
        setDecisionId(detail.decision.id);
        setTitle(detail.decision.title);
        setPleasures(padSlots(detail.pleasureItems.map((i) => i.content)));
        setPains(padSlots(detail.painItems.map((i) => i.content)));
      }
      if (mounted) setLoading(false);
    })();
    return () => {
      mounted = false;
    };
  }, [getPainPleasureDetail, initialDecisionId]);

  const handleSave = async () => {
    if (!title.trim()) {
      showToast('لطفاً عنوان تصمیم را در بالای صفحه بنویسید.');
      return;
    }
    if (saving) return;
    setSaving(true);
    try {
      const saved = await savePainPleasure({
        id: decisionId,
        title: title.trim(),
        pleasureContents: pleasures,
        painContents: pains,
      });
      setDecisionId(saved.decision.id);
      setTitle(saved.decision.title);
      setPleasures(padSlots(saved.pleasureItems.map((i) => i.content)));
      setPains(padSlots(saved.painItems.map((i) => i.content)));
      setIsEditing(false);
      showToast('تصمیم در اهرم رنج و لذت ذخیره شد.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!decisionId) {
      goBack();
      return;
    }
    await removePainPleasure(decisionId);
    showToast('تصمیم حذف شد.');
    goBack();
  };

  const filledPleasures = pleasures.filter((v) => v.trim().length > 0);
  const filledPains = pains.filter((v) => v.trim().length > 0);

  return (
    <ScreenShell
      title="اهرم رنج و لذت"
      icon={<Scale size={19} className="text-[#34D399]" />}
      onBack={goBack}
      leftAction={
        <div className="flex items-center gap-1.5">
          {!isEditing && decisionId && (
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="flex h-9 items-center gap-1 rounded-full border border-[#38BDF8]/25 bg-[#38BDF8]/10 px-3 text-[11px] font-semibold text-[#38BDF8] cursor-pointer"
            >
              <Pencil size={13} />
              <span>ویرایش</span>
            </button>
          )}
          {decisionId && (
            <button
              type="button"
              onClick={handleDelete}
              aria-label="حذف"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#FB7185]/25 bg-[#FB7185]/10 text-[#FB7185] cursor-pointer"
            >
              <Trash2 size={14} />
            </button>
          )}
        </div>
      }
      footer={
        isEditing ? (
          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="flex h-12 w-full items-center justify-center gap-1.5 rounded-[14px] bg-[#34D399] text-sm font-bold text-[#07101C] transition active:scale-[0.98] disabled:opacity-50 cursor-pointer"
          >
            <Check size={17} strokeWidth={2.5} />
            <span>{saving ? 'در حال ذخیره...' : 'ذخیره اهرم رنج و لذت'}</span>
          </button>
        ) : undefined
      }
    >
      {loading ? (
        <div className="py-12 text-center text-xs text-[#94A3B8]">
          در حال بارگذاری...
        </div>
      ) : (
        <>
          <Card variant="highlight" className="flex flex-col gap-2">
            <label className="text-[11px] font-medium text-[#94A3B8]">
              عنوان تصمیم
            </label>
            {isEditing ? (
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="تصمیم مهمت رو اینجا بنویس..."
                className="mp-input font-semibold"
              />
            ) : (
              <h2 className="text-base font-bold text-[#F8FAFC]">{title}</h2>
            )}
          </Card>

          {/* Dual Column: Right = Pleasure (Emerald), Left = Pain (Rose) */}
          <div className="grid grid-cols-2 gap-2.5">
            {/* Right Column: Pleasure */}
            <div className="flex flex-col gap-2 rounded-[18px] border border-[#34D399]/25 bg-[#34D399]/[0.05] p-2.5">
              <div className="text-center">
                <div className="text-xs font-bold text-[#34D399]">
                  لذت انجام
                </div>
                <div className="tnum text-[10px] text-[#94A3B8]">
                  ({toPersianDigits(filledPleasures.length)} مورد)
                </div>
              </div>

              {isEditing ? (
                <>
                  {pleasures.map((val, idx) => (
                    <div key={`pl-${idx}`} className="flex items-center gap-1">
                      <span className="tnum w-4 shrink-0 text-center text-[10px] text-[#34D399]/80">
                        {toPersianDigits(idx + 1)}
                      </span>
                      <input
                        type="text"
                        value={val}
                        onChange={(e) => {
                          const nextVal = e.target.value;
                          setPleasures((prev) => {
                            const copy = [...prev];
                            copy[idx] = nextVal;
                            return copy;
                          });
                        }}
                        placeholder="نتیجه خوب..."
                        className="mp-input !rounded-[10px] !px-2 !py-1.5 !text-xs border-[#34D399]/20"
                      />
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => setPleasures((p) => [...p, ''])}
                    className="mt-1 flex h-9 items-center justify-center gap-1 rounded-[10px] border border-dashed border-[#34D399]/35 text-[11px] font-semibold text-[#34D399] cursor-pointer"
                  >
                    <Plus size={13} />
                    <span>افزودن ردیف</span>
                  </button>
                </>
              ) : filledPleasures.length === 0 ? (
                <p className="py-4 text-center text-[11px] text-[#64748B]">
                  موردی ثبت نشده
                </p>
              ) : (
                filledPleasures.map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-[11px] bg-[#0D111D]/90 p-2 text-xs leading-5 text-[#F8FAFC]"
                  >
                    <span className="tnum ml-1 font-bold text-[#34D399]">
                      {toPersianDigits(idx + 1)}.
                    </span>
                    {item}
                  </div>
                ))
              )}
            </div>

            {/* Left Column: Pain */}
            <div className="flex flex-col gap-2 rounded-[18px] border border-[#FB7185]/25 bg-[#FB7185]/[0.05] p-2.5">
              <div className="text-center">
                <div className="text-xs font-bold text-[#FB7185]">
                  رنج انجام ندادن
                </div>
                <div className="tnum text-[10px] text-[#94A3B8]">
                  ({toPersianDigits(filledPains.length)} مورد)
                </div>
              </div>

              {isEditing ? (
                <>
                  {pains.map((val, idx) => (
                    <div key={`pa-${idx}`} className="flex items-center gap-1">
                      <span className="tnum w-4 shrink-0 text-center text-[10px] text-[#FB7185]/80">
                        {toPersianDigits(idx + 1)}
                      </span>
                      <input
                        type="text"
                        value={val}
                        onChange={(e) => {
                          const nextVal = e.target.value;
                          setPains((prev) => {
                            const copy = [...prev];
                            copy[idx] = nextVal;
                            return copy;
                          });
                        }}
                        placeholder="پیامد منفی..."
                        className="mp-input !rounded-[10px] !px-2 !py-1.5 !text-xs border-[#FB7185]/20"
                      />
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => setPains((p) => [...p, ''])}
                    className="mt-1 flex h-9 items-center justify-center gap-1 rounded-[10px] border border-dashed border-[#FB7185]/35 text-[11px] font-semibold text-[#FB7185] cursor-pointer"
                  >
                    <Plus size={13} />
                    <span>افزودن ردیف</span>
                  </button>
                </>
              ) : filledPains.length === 0 ? (
                <p className="py-4 text-center text-[11px] text-[#64748B]">
                  موردی ثبت نشده
                </p>
              ) : (
                filledPains.map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-[11px] bg-[#0D111D]/90 p-2 text-xs leading-5 text-[#F8FAFC]"
                  >
                    <span className="tnum ml-1 font-bold text-[#FB7185]">
                      {toPersianDigits(idx + 1)}.
                    </span>
                    {item}
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </ScreenShell>
  );
};
