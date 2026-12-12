import React from 'react';
import { Bell, Send } from 'lucide-react';
import { AppSwitch } from '../components/AppSwitch';
import { Card } from '../components/Card';
import { useToast } from '../components/FeedbackToast';
import { ScreenShell } from '../components/ScreenShell';
import { useDatabase } from '../db/DatabaseContext';
import { useNavigation } from '../navigation/NavigationContext';
import { notificationService } from '../services/notificationService';
import { REMINDER_DEFINITIONS } from '../services/notificationTypes';

export const NotificationSettingsScreen: React.FC = () => {
  const { goBack } = useNavigation();
  const { settings, updateSetting } = useDatabase();
  const { showToast } = useToast();

  const masterEnabled = settings.notifications_enabled !== 'false';

  const handleToggleMaster = async (val: boolean) => {
    await updateSetting('notifications_enabled', String(val));
    showToast(val ? 'یادآورهای روزانه فعال شدند.' : 'یادآورها غیرفعال شدند.');
  };

  const handleTest = async () => {
    await notificationService.sendTestNotification(
      'نبض ذهن | تست یادآور',
      'اعلان‌های یادآور نبض ذهن با موفقیت آماده هستند.'
    );
    showToast('اعلان آزمایشی ارسال شد.');
  };

  return (
    <ScreenShell
      title="نوتیفیکیشن‌های یادآور"
      icon={<Bell size={19} className="text-[#FBBF24]" />}
      onBack={goBack}
    >
      <Card variant="highlight" className="flex items-center justify-between gap-3">
        <div>
          <div className="text-sm font-bold text-[#F8FAFC]">
            کلید اصلی یادآورها
          </div>
          <div className="mt-0.5 text-xs text-[#94A3B8]">
            فعال یا غیرفعال کردن تمام اعلان‌های روزانه
          </div>
        </div>
        <AppSwitch
          value={masterEnabled}
          onValueChange={handleToggleMaster}
          ariaLabel="فعال‌سازی نوتیفیکیشن‌ها"
        />
      </Card>

      <div className="flex flex-col gap-2.5">
        {REMINDER_DEFINITIONS.map((def) => {
          const isOn = settings[def.settingEnabledKey] !== 'false';
          const timeVal = settings[def.settingTimeKey] ?? def.defaultTime;
          return (
            <Card
              key={def.id}
              className={`flex flex-col gap-2.5 transition ${
                !masterEnabled ? 'opacity-50' : ''
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-sm font-bold text-[#F8FAFC]">
                    {def.title}
                  </div>
                  <div className="mt-0.5 text-xs text-[#94A3B8]">
                    {def.body}
                  </div>
                </div>
                <AppSwitch
                  value={isOn}
                  disabled={!masterEnabled}
                  onValueChange={async (v) => {
                    await updateSetting(def.settingEnabledKey, String(v));
                  }}
                />
              </div>

              <div className="flex items-center justify-between border-t border-white/[0.06] pt-2.5">
                <span className="text-xs text-[#94A3B8]">ساعت یادآوری</span>
                <input
                  type="time"
                  disabled={!masterEnabled || !isOn}
                  value={timeVal}
                  onChange={async (e) => {
                    if (e.target.value) {
                      await updateSetting(def.settingTimeKey, e.target.value);
                      showToast('ساعت یادآور به‌روزرسانی شد.');
                    }
                  }}
                  dir="ltr"
                  className="tnum rounded-[11px] border border-[#38BDF8]/25 bg-[#0D111D] px-3 py-1.5 text-xs font-semibold text-[#38BDF8]"
                />
              </div>
            </Card>
          );
        })}
      </div>

      <button
        type="button"
        onClick={handleTest}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-[14px] border border-[#38BDF8]/30 bg-[#38BDF8]/12 text-xs font-bold text-[#38BDF8] transition hover:bg-[#38BDF8]/18 cursor-pointer"
      >
        <Send size={15} />
        <span>ارسال اعلان تستی فوری</span>
      </button>
    </ScreenShell>
  );
};
