import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';
import { X } from 'lucide-react';
import { MoodType } from '../db/types';
import { useMobileViewport } from '../hooks/useMobileViewport';
import { MoodCheckInForm } from './MoodCheckInForm';

interface MoodModalContextValue {
  openMoodModal: (initialMood?: MoodType | null) => void;
  closeMoodModal: () => void;
}

const MoodModalContext = createContext<MoodModalContextValue>({
  openMoodModal: () => {},
  closeMoodModal: () => {},
});

export const MoodModalProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [visible, setVisible] = useState(false);
  const [initialMood, setInitialMood] = useState<MoodType | null>(null);
  const [formKey, setFormKey] = useState(0);
  const { isKeyboardOpen } = useMobileViewport();

  const openMoodModal = useCallback((preset: MoodType | null = null) => {
    setInitialMood(preset);
    setFormKey((k) => k + 1);
    setVisible(true);
  }, []);

  const closeMoodModal = useCallback(() => {
    setVisible(false);
  }, []);

  const value = useMemo(
    () => ({ openMoodModal, closeMoodModal }),
    [openMoodModal, closeMoodModal]
  );

  return (
    <MoodModalContext.Provider value={value}>
      {children}
      {visible && (
        <div
          className="absolute inset-0 z-[200] flex flex-col justify-end bg-[#04060C]/78 backdrop-blur-sm"
          onClick={closeMoodModal}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="mp-enter mx-auto flex w-full max-w-[440px] flex-col rounded-t-[28px] border border-b-0 border-white/[0.1] bg-[#121726] px-4 pt-3 shadow-[0_-18px_50px_rgba(0,0,0,0.65)]"
            style={{
              maxHeight: isKeyboardOpen ? '94%' : '86%',
              paddingBottom: isKeyboardOpen
                ? '14px'
                : 'calc(var(--safe-bottom-inset) + 18px)',
            }}
          >
            <div className="mx-auto mb-3 h-1 w-10 shrink-0 rounded-full bg-white/20" />

            <div className="mb-3.5 flex shrink-0 items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-[#F8FAFC]">
                  الان حالت چطوره؟
                </h2>
                <p className="text-xs text-[#94A3B8]">
                  با یک ضربه حالت فعلیت رو ثبت کن
                </p>
              </div>
              <button
                type="button"
                onClick={closeMoodModal}
                aria-label="بستن"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/[0.08] bg-[#0D111D] text-[#94A3B8] hover:text-[#F8FAFC] cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mp-scroll min-h-0 flex-1 pb-2">
              <MoodCheckInForm
                key={formKey}
                initialMood={initialMood}
                onSaved={closeMoodModal}
              />
            </div>
          </div>
        </div>
      )}
    </MoodModalContext.Provider>
  );
};

export function useMoodModal(): MoodModalContextValue {
  return useContext(MoodModalContext);
}
