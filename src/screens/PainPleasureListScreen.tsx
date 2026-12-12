import React, { useState } from 'react';
import { ArrowLeft, Plus, Scale, Trash2 } from 'lucide-react';
import { Card } from '../components/Card';
import { useToast } from '../components/FeedbackToast';
import { ScreenShell } from '../components/ScreenShell';
import { useDatabase } from '../db/DatabaseContext';
import { useNavigation } from '../navigation/NavigationContext';
import { getJalaliInfo, parseSafeDate, toPersianDigits } from '../utils/jalali';

export const PainPleasureListScreen: React.FC = () => {
  const { goBack, navigate } = useNavigation();
  const { painPleasureDecisions, removePainPleasure } = useDatabase();
  const { showToast } = useToast();
  const [newTitle, setNewTitle] = useState('');

  const handleStartNew = () => {
    const trimmed = newTitle.trim();
    setNewTitle('');
    navigate({
      name: 'PainPleasureDetail',
      params: { initialTitle: trimmed },
    });
  };

  const handleDelete = async (id: number) => {
    await removePainPleasure(id);
    showToast('تصمیم حذف شد.');
  };

  return (
    <ScreenShell
      title="اهرم رنج و لذت"
      icon={<Scale size={19} className="text-[#34D399]" />}
      onBack={goBack}
    >
      <Card variant="highlight" className="flex flex-col gap-3">
        <h2 className="text-[15px] font-bold text-[#F8FAFC]">
          ایجاد تصمیم جدید
        </h2>
        <p className="text-xs leading-5 text-[#94A3B8]">
          تصمیم مهمت رو بنویس تا در یک صفحه اختصاصی دو ستونه، بهترین نتایج انجام
          و بدترین پیامدهای انجام ندادنش رو شفاف کنی:
        </p>
        <input
          type="text"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleStartNew()}
          placeholder="تصمیمت چیه؟ (مثلاً: شروع ورزش روزانه)"
          maxLength={140}
          className="mp-input"
        />
        <button
          type="button"
          onClick={handleStartNew}
          className="flex h-12 w-full items-center justify-center gap-1.5 rounded-[14px] bg-[#34D399] text-xs font-bold text-[#07101C] transition active:scale-[0.98] cursor-pointer"
        >
          <Plus size={17} strokeWidth={2.5} />
          <span>باز کردن صفحه دو ستونی تصمیم</span>
          <ArrowLeft size={15} />
        </button>
      </Card>

      <div className="flex items-center justify-between px-1">
        <h3 className="tnum text-sm font-bold text-[#F8FAFC]">
          لیست تصمیمات من ({toPersianDigits(painPleasureDecisions.length)})
        </h3>
      </div>

      {painPleasureDecisions.length === 0 ? (
        <Card className="py-8 text-center text-xs text-[#64748B]">
          هنوز تصمیمی در اهرم رنج و لذت ثبت نشده است.
        </Card>
      ) : (
        <div className="divide-y divide-white/[0.06] overflow-hidden rounded-[22px] border border-white/[0.07] bg-[#121726]">
          {painPleasureDecisions.map((d) => (
            <div key={d.id} className="flex items-center justify-between gap-2 px-4 py-3.5">
              <button
                type="button"
                onClick={() =>
                  navigate({
                    name: 'PainPleasureDetail',
                    params: { decisionId: d.id },
                  })
                }
                className="min-w-0 flex-1 text-right cursor-pointer"
              >
                <div className="text-sm font-bold text-[#F8FAFC]">{d.title}</div>
                <div className="tnum mt-1 flex flex-wrap items-center gap-2 text-[11px]">
                  <span className="font-semibold text-[#34D399]">
                    لذت: {toPersianDigits(d.pleasureCount)}
                  </span>
                  <span className="text-[#64748B]">·</span>
                  <span className="font-semibold text-[#FB7185]">
                    رنج: {toPersianDigits(d.painCount)}
                  </span>
                  <span className="text-[#64748B]">·</span>
                  <span className="text-[#94A3B8]">
                    {getJalaliInfo(parseSafeDate(d.updated_at)).shortLabel}
                  </span>
                </div>
              </button>
              <button
                type="button"
                onClick={() => handleDelete(d.id)}
                aria-label="حذف"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#64748B] hover:bg-[#F43F5E]/15 hover:text-[#FB7185] cursor-pointer"
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>
      )}
    </ScreenShell>
  );
};
