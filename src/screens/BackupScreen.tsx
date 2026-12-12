import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileJson,
  RefreshCw,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import { Card } from '../components/Card';
import { useToast } from '../components/FeedbackToast';
import { ScreenShell } from '../components/ScreenShell';
import { useDatabase } from '../db/DatabaseContext';
import { TABLE_METADATA } from '../db/schema';
import { BackupRestoreMode, MindPulseBackupPayload } from '../db/types';
import { useNavigation } from '../navigation/NavigationContext';
import { backupFileService } from '../services/backupService';
import {
  countBackupRecords,
  parseAndValidateBackupJson,
} from '../utils/backupValidator';
import { getJalaliInfo, toPersianDigits } from '../utils/jalali';

export const BackupScreen: React.FC = () => {
  const { goBack } = useNavigation();
  const { exportBackup, importBackup, diagnostics } = useDatabase();
  const { showToast } = useToast();

  const [rawJson, setRawJson] = useState('');
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
  const [restoreMode, setRestoreMode] = useState<BackupRestoreMode>('merge');
  const [busy, setBusy] = useState(false);

  const totalRecords =
    diagnostics?.tables.reduce((acc, t) => acc + t.count, 0) ?? 0;
  const totalTables = diagnostics?.totalTables ?? TABLE_METADATA.length;

  // Live pre-import backup inspector
  const inspection = useMemo<{
    payload: MindPulseBackupPayload | null;
    recordCount: number;
    nonEmptyTables: { title: string; count: number }[];
    isLegacyV1: boolean;
    error: string | null;
  }>(() => {
    const trimmed = rawJson.trim();
    if (!trimmed) {
      return {
        payload: null,
        recordCount: 0,
        nonEmptyTables: [],
        isLegacyV1: false,
        error: null,
      };
    }
    try {
      const payload = parseAndValidateBackupJson(trimmed);
      const recordCount = countBackupRecords(payload);
      const rawParsed = JSON.parse(trimmed) as {
        tables?: Record<string, unknown>;
      };
      const isLegacyV1 = !Array.isArray(rawParsed.tables?.decision_audits);
      const tableRecordMap = payload.tables as unknown as Record<string, unknown[]>;
      const nonEmptyTables = TABLE_METADATA.map((meta) => ({
        title: meta.persianTitle,
        count: Array.isArray(tableRecordMap[meta.name])
          ? tableRecordMap[meta.name].length
          : 0,
      })).filter((t) => t.count > 0);
      return {
        payload,
        recordCount,
        nonEmptyTables,
        isLegacyV1,
        error: null,
      };
    } catch (err) {
      return {
        payload: null,
        recordCount: 0,
        nonEmptyTables: [],
        isLegacyV1: false,
        error:
          err instanceof Error ? err.message : 'ساختار فایل پشتیبان معتبر نیست.',
      };
    }
  }, [rawJson]);

  const handleDownloadJson = async () => {
    setBusy(true);
    try {
      const payload = await exportBackup();
      const json = JSON.stringify(payload, null, 2);
      const dateStr = getJalaliInfo(new Date()).dateKey.replace(/\//g, '-');
      const ok = await backupFileService.exportJsonFile(
        `mindpulse-backup-${dateStr}.json`,
        json
      );
      if (ok) {
        showToast('فایل پشتیبان JSON دانلود شد.');
      }
    } finally {
      setBusy(false);
    }
  };

  const handleCopyJson = async () => {
    setBusy(true);
    try {
      const payload = await exportBackup();
      const ok = await backupFileService.copyToClipboard(
        JSON.stringify(payload, null, 2)
      );
      showToast(
        ok ? 'متن JSON پشتیبان در کلیپ‌بورد کپی شد.' : 'خطا در کپی کردن.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handlePickFile = async () => {
    try {
      const file = await backupFileService.pickJsonFile();
      if (file) {
        setSelectedFileName(file.fileName);
        setRawJson(file.content);
        const parsed = parseAndValidateBackupJson(file.content);
        const count = countBackupRecords(parsed);
        showToast(
          `فایل معتبر است (${toPersianDigits(count)} رکورد). پیش‌نمایش را ببین و بازیابی را بزن.`
        );
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'فایل انتخاب‌شده معتبر نیست.');
    }
  };

  const handleRestore = async () => {
    if (!inspection.payload) {
      showToast(
        inspection.error ?? 'ابتدا فایل پشتیبان معتبر را انتخاب یا وارد کنید.'
      );
      return;
    }
    setBusy(true);
    try {
      const result = await importBackup(inspection.payload, restoreMode);
      setRawJson('');
      setSelectedFileName(null);
      showToast(
        `بازیابی با موفقیت انجام شد (${toPersianDigits(result.importedRecords)} رکورد).`
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'خطا در بازیابی پشتیبان.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScreenShell
      title="پشتیبان‌گیری و بازیابی"
      subtitle="کاملاً لوکال و سازگار با فایل‌های قدیمی و جدید"
      icon={<FileJson size={19} className="text-[#FB7185]" />}
      onBack={goBack}
    >
      {/* Export Card */}
      <Card variant="highlight" className="flex flex-col gap-3.5">
        <div>
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#F8FAFC]">
              خروجی کامل داده‌ها (Export)
            </h2>
            <span className="tnum text-[11px] font-semibold text-[#38BDF8]">
              {toPersianDigits(totalRecords)} رکورد
            </span>
          </div>
          <p className="mt-1 text-xs leading-5 text-[#94A3B8]">
            تمام {toPersianDigits(totalTables)} جدول دیتابیس شما از جمله پایش
            تصمیمات روزانه در یک فایل استاندارد JSON ذخیره می‌شود.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={handleDownloadJson}
            className="flex h-11 flex-1 items-center justify-center gap-1.5 rounded-[14px] bg-[#38BDF8] text-xs font-bold text-[#07101C] transition active:scale-[0.98] cursor-pointer"
          >
            <Download size={16} />
            <span>دانلود فایل JSON</span>
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={handleCopyJson}
            className="flex h-11 items-center justify-center gap-1.5 rounded-[14px] border border-white/[0.08] bg-[#0D111D] px-3.5 text-xs font-medium text-[#F8FAFC] transition hover:border-white/[0.15] cursor-pointer"
          >
            <Copy size={15} />
            <span>کپی متن</span>
          </button>
        </div>
      </Card>

      {/* Compatibility Assurance */}
      <div className="flex items-start gap-2.5 rounded-[16px] border border-[#34D399]/20 bg-[#34D399]/[0.06] px-3.5 py-3">
        <ShieldCheck size={17} className="mt-0.5 shrink-0 text-[#34D399]" />
        <p className="text-[11px] leading-5 text-[#CBD5E1]">
          فایل‌های پشتیبان نسخه‌های قبلی «نبض ذهن» (نسخه ۱.۰ با ۱۴ جدول) و نسخه
          جدید (۱۵ جدول) هر دو به‌صورت خودکار تشخیص داده و بدون از دست رفتن اطلاعات
          بازیابی می‌شوند.
        </p>
      </div>

      {/* Import Card */}
      <Card className="flex flex-col gap-3.5">
        <div>
          <h2 className="text-sm font-bold text-[#F8FAFC]">
            بازیابی از پشتیبان (Import)
          </h2>
          <p className="mt-1 text-xs leading-5 text-[#94A3B8]">
            فایل JSON پشتیبان را از دستگاه انتخاب کن یا متن آن را در کادر زیر قرار
            بده:
          </p>
        </div>

        <button
          type="button"
          onClick={handlePickFile}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-[14px] border border-dashed border-[#38BDF8]/40 bg-[#38BDF8]/[0.08] text-xs font-semibold text-[#38BDF8] transition hover:bg-[#38BDF8]/12 cursor-pointer"
        >
          <Upload size={16} />
          <span>
            {selectedFileName
              ? `فایل انتخاب‌شده: ${selectedFileName}`
              : 'انتخاب فایل JSON از دستگاه'}
          </span>
        </button>

        <textarea
          value={rawJson}
          onChange={(e) => {
            setRawJson(e.target.value);
            if (!e.target.value.trim()) setSelectedFileName(null);
          }}
          placeholder='{"app":"mindpulse", ...}'
          rows={4}
          dir="ltr"
          className="mp-input font-mono !text-left !text-xs"
        />

        {/* Pre-Import Inspector */}
        {inspection.error && (
          <div className="flex items-start gap-2 rounded-[14px] border border-[#FB7185]/30 bg-[#FB7185]/10 px-3 py-2.5 text-xs text-[#FB7185]">
            <AlertCircle size={15} className="mt-0.5 shrink-0" />
            <span>{inspection.error}</span>
          </div>
        )}

        {inspection.payload && (
          <div className="flex flex-col gap-2.5 rounded-[16px] border border-[#34D399]/25 bg-[#0D111D] p-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#34D399]">
                <CheckCircle2 size={15} />
                <span>فایل پشتیبان معتبر و آماده بازیابی</span>
              </div>
              <span className="tnum text-[11px] font-semibold text-[#38BDF8]">
                {toPersianDigits(inspection.recordCount)} رکورد
              </span>
            </div>

            <div className="tnum flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-[#94A3B8]">
              <span>نسخه {inspection.payload.version}</span>
              <span className="text-[#64748B]">·</span>
              <span>تاریخ: {toPersianDigits(inspection.payload.shamsi_date)}</span>
              <span className="text-[#64748B]">·</span>
              <span className="text-[#34D399]">
                {inspection.isLegacyV1
                  ? 'بکاپ نسخه قبلی (سازگاری خودکار)'
                  : 'بکاپ نسخه جدید (۱۵ جدول)'}
              </span>
            </div>

            {inspection.nonEmptyTables.length > 0 && (
              <div className="grid grid-cols-2 gap-1.5 border-t border-white/[0.06] pt-2">
                {inspection.nonEmptyTables.map((tbl) => (
                  <div
                    key={tbl.title}
                    className="flex items-center justify-between rounded-[9px] bg-[#121726] px-2.5 py-1.5 text-[11px]"
                  >
                    <span className="truncate text-[#94A3B8]">{tbl.title}</span>
                    <span className="tnum font-bold text-[#F8FAFC]">
                      {toPersianDigits(tbl.count)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Restore Mode Segmented Control */}
        <div className="mp-segmented grid grid-cols-2">
          <button
            type="button"
            onClick={() => setRestoreMode('merge')}
            className={`h-10 rounded-[12px] text-xs font-bold transition cursor-pointer ${
              restoreMode === 'merge'
                ? 'bg-[#34D399]/18 text-[#34D399] ring-1 ring-[#34D399]/35'
                : 'text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
          >
            ادغام هوشمند (امن)
          </button>
          <button
            type="button"
            onClick={() => setRestoreMode('replace')}
            className={`h-10 rounded-[12px] text-xs font-bold transition cursor-pointer ${
              restoreMode === 'replace'
                ? 'bg-[#FB7185]/18 text-[#FB7185] ring-1 ring-[#FB7185]/35'
                : 'text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
          >
            جایگزینی کامل
          </button>
        </div>

        <button
          type="button"
          disabled={busy || !inspection.payload}
          onClick={handleRestore}
          className="flex h-12 w-full items-center justify-center gap-1.5 rounded-[14px] bg-[#34D399] text-sm font-bold text-[#07101C] transition active:scale-[0.98] disabled:opacity-40 cursor-pointer"
        >
          {busy ? (
            <RefreshCw size={16} className="animate-spin" />
          ) : (
            <Check size={17} strokeWidth={2.5} />
          )}
          <span>شروع بازیابی داده‌ها</span>
        </button>
      </Card>
    </ScreenShell>
  );
};
