import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Check } from 'lucide-react';

interface ToastContextValue {
  showToast: (message: string) => void;
}

const ToastContext = createContext<ToastContextValue>({
  showToast: () => {},
});

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [message, setMessage] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((msg: string) => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    setMessage(msg);
    timerRef.current = setTimeout(() => {
      setMessage(null);
    }, 2800);
  }, []);

  const value = useMemo(() => ({ showToast }), [showToast]);

  return (
    <ToastContext.Provider value={value}>
      <div className="relative flex h-full w-full flex-col overflow-hidden">
        {children}
        {message && (
          <div
            className="pointer-events-none fixed inset-x-4 z-[999] flex justify-center"
            style={{ top: 'calc(env(safe-area-inset-top, 0px) + 14px)' }}
          >
            <div className="mp-enter flex max-w-[380px] items-center gap-2.5 rounded-2xl border border-white/[0.12] bg-[#161F33]/94 px-4 py-2.5 text-xs font-medium text-[#F8FAFC] shadow-[0_14px_38px_rgba(0,0,0,0.55)] backdrop-blur-xl">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#38BDF8]/18 text-[#38BDF8]">
                <Check size={12} strokeWidth={2.8} />
              </span>
              <span className="leading-5">{message}</span>
            </div>
          </div>
        )}
      </div>
    </ToastContext.Provider>
  );
};

export function useToast(): ToastContextValue {
  return useContext(ToastContext);
}
