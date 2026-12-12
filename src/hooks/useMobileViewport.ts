import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

export type NavBarClearanceMode = 'auto' | 'samsung_buttons' | 'gesture';

export interface MobileViewportState {
  isMobileLayout: boolean;
  isAndroid: boolean;
  isKeyboardOpen: boolean;
  keyboardHeight: number;
  dynamicBottomBar: number;
  effectiveBottomInset: number;
  navBarMode: NavBarClearanceMode;
  setNavBarMode: (mode: NavBarClearanceMode) => void;
  /** Desktop preview helpers for visually testing Samsung 3-button bar & keyboard */
  simSamsungNav: boolean;
  setSimSamsungNav: (v: boolean) => void;
  simKeyboard: boolean;
  setSimKeyboard: (v: boolean) => void;
  scrollActiveInputIntoView: (el?: HTMLElement | null) => void;
}

const MobileViewportContext = createContext<MobileViewportState>({
  isMobileLayout: true,
  isAndroid: false,
  isKeyboardOpen: false,
  keyboardHeight: 0,
  dynamicBottomBar: 0,
  effectiveBottomInset: 0,
  navBarMode: 'auto',
  setNavBarMode: () => {},
  simSamsungNav: false,
  setSimSamsungNav: () => {},
  simKeyboard: false,
  setSimKeyboard: () => {},
  scrollActiveInputIntoView: () => {},
});

const STORAGE_NAV_MODE_KEY = 'mindpulse_nav_bar_mode_v1';

function isEditableElement(el: EventTarget | null): el is HTMLElement {
  if (!(el instanceof HTMLElement)) return false;
  const tag = el.tagName;
  if (tag === 'TEXTAREA') return true;
  if (tag === 'INPUT') {
    const type = (el as HTMLInputElement).type?.toLowerCase();
    return !['checkbox', 'radio', 'button', 'submit', 'reset', 'file', 'range', 'color'].includes(
      type
    );
  }
  return el.isContentEditable;
}

function findScrollableAncestor(el: HTMLElement): HTMLElement | null {
  let node: HTMLElement | null = el.parentElement;
  while (node && node !== document.body) {
    const style = window.getComputedStyle(node);
    const overflowY = style.overflowY;
    if (
      (overflowY === 'auto' || overflowY === 'scroll') &&
      node.scrollHeight > node.clientHeight + 4
    ) {
      return node;
    }
    node = node.parentElement;
  }
  return null;
}

export const MobileViewportProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [windowWidth, setWindowWidth] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerWidth : 412
  );
  const [isAndroid] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? /Android/i.test(navigator.userAgent) : false
  );
  const [navBarMode, setNavBarModeState] = useState<NavBarClearanceMode>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_NAV_MODE_KEY);
      if (saved === 'auto' || saved === 'samsung_buttons' || saved === 'gesture') {
        return saved;
      }
    } catch {
      // ignore
    }
    return 'auto';
  });

  const [isKeyboardOpenReal, setIsKeyboardOpenReal] = useState(false);
  const [keyboardHeightReal, setKeyboardHeightReal] = useState(0);
  const [dynamicBottomBarReal, setDynamicBottomBarReal] = useState(0);
  const [simSamsungNav, setSimSamsungNav] = useState(false);
  const [simKeyboard, setSimKeyboard] = useState(false);

  const activeInputRef = useRef<HTMLElement | null>(null);
  const baselineHeightRef = useRef<number>(
    typeof window !== 'undefined' ? window.innerHeight : 800
  );

  const isMobileLayout = windowWidth < 540;

  const setNavBarMode = useCallback((mode: NavBarClearanceMode) => {
    setNavBarModeState(mode);
    try {
      window.localStorage.setItem(STORAGE_NAV_MODE_KEY, mode);
    } catch {
      // ignore
    }
  }, []);

  const scrollActiveInputIntoView = useCallback((targetEl?: HTMLElement | null) => {
    const el = targetEl ?? activeInputRef.current;
    if (!el || !document.contains(el)) return;

    const performScroll = () => {
      if (!document.contains(el)) return;
      const scroller = findScrollableAncestor(el);
      if (scroller) {
        const scrollerRect = scroller.getBoundingClientRect();
        const elRect = el.getBoundingClientRect();
        const visibleHeight = scrollerRect.height;
        // Keep the focused input comfortably in the upper-middle (~38%) of the visible scroll area
        const desiredTop = scrollerRect.top + Math.min(visibleHeight * 0.34, 150);
        const delta = elRect.top - desiredTop;
        if (Math.abs(delta) > 12) {
          scroller.scrollBy({ top: delta, behavior: 'smooth' });
        }
      } else {
        el.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
      }
    };

    // Trigger immediately + after virtual keyboard animation settles on Android/Samsung/iOS
    requestAnimationFrame(performScroll);
    window.setTimeout(performScroll, 140);
    window.setTimeout(performScroll, 340);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const syncViewportMetrics = () => {
      const w = window.innerWidth;
      setWindowWidth(w);

      const vv = window.visualViewport;
      const layoutH = window.innerHeight;
      const vvH = vv ? vv.height : layoutH;
      const vvOffsetTop = vv ? vv.offsetTop : 0;

      // Track baseline height when no input is focused (handles orientation change)
      if (!activeInputRef.current && vvH >= baselineHeightRef.current - 60) {
        baselineHeightRef.current = Math.max(layoutH, vvH);
      }

      // Compute keyboard height from both layout delta and baseline delta
      const deltaFromLayout = Math.max(0, layoutH - vvH - vvOffsetTop);
      const deltaFromBaseline = Math.max(0, baselineHeightRef.current - vvH);
      const hasFocusedInput = Boolean(
        activeInputRef.current && document.activeElement === activeInputRef.current
      );

      // Virtual keyboard detection (>120px shrink, or focused text field on mobile)
      const detectedKbHeight =
        deltaFromLayout > 120
          ? Math.round(deltaFromLayout)
          : hasFocusedInput && deltaFromBaseline > 140
          ? Math.round(deltaFromBaseline)
          : 0;

      const kbOpen =
        detectedKbHeight > 0 || (hasFocusedInput && w < 540 && deltaFromBaseline > 90);

      setKeyboardHeightReal(detectedKbHeight);
      setIsKeyboardOpenReal(kbOpen);

      // When keyboard is NOT open, any 24px–100px bottom viewport delta is the system nav bar
      // (such as Samsung's 3-button bar popping up over the bottom edge).
      const systemBarDelta =
        !kbOpen && deltaFromLayout > 16 && deltaFromLayout <= 115
          ? Math.round(deltaFromLayout)
          : 0;
      setDynamicBottomBarReal(systemBarDelta);

      const root = document.documentElement;
      if (vv) {
        root.style.setProperty('--app-height', `${Math.round(vvH)}px`);
        root.style.setProperty('--vv-offset-top', `${Math.round(vvOffsetTop)}px`);
      } else {
        root.style.setProperty('--app-height', '100dvh');
        root.style.setProperty('--vv-offset-top', '0px');
      }
      root.style.setProperty('--keyboard-height', `${detectedKbHeight}px`);

      if (kbOpen && activeInputRef.current) {
        scrollActiveInputIntoView(activeInputRef.current);
      }
    };

    const handleFocusIn = (e: FocusEvent) => {
      if (isEditableElement(e.target)) {
        activeInputRef.current = e.target;
        // On touch/mobile devices, immediately prepare scroll & hide floating chrome
        if (window.innerWidth < 540 || /Android|iPhone|iPad/i.test(navigator.userAgent)) {
          setIsKeyboardOpenReal(true);
        }
        scrollActiveInputIntoView(e.target);
        syncViewportMetrics();
      }
    };

    const handleFocusOut = () => {
      window.setTimeout(() => {
        if (!isEditableElement(document.activeElement)) {
          activeInputRef.current = null;
          setIsKeyboardOpenReal(false);
          setKeyboardHeightReal(0);
          syncViewportMetrics();
        }
      }, 120);
    };

    const handleOrientation = () => {
      window.setTimeout(() => {
        baselineHeightRef.current = window.innerHeight;
        syncViewportMetrics();
      }, 260);
    };

    syncViewportMetrics();

    window.addEventListener('resize', syncViewportMetrics);
    window.addEventListener('orientationchange', handleOrientation);
    document.addEventListener('focusin', handleFocusIn, true);
    document.addEventListener('focusout', handleFocusOut, true);
    window.visualViewport?.addEventListener('resize', syncViewportMetrics);
    window.visualViewport?.addEventListener('scroll', syncViewportMetrics);

    return () => {
      window.removeEventListener('resize', syncViewportMetrics);
      window.removeEventListener('orientationchange', handleOrientation);
      document.removeEventListener('focusin', handleFocusIn, true);
      document.removeEventListener('focusout', handleFocusOut, true);
      window.visualViewport?.removeEventListener('resize', syncViewportMetrics);
      window.visualViewport?.removeEventListener('scroll', syncViewportMetrics);
    };
  }, [scrollActiveInputIntoView]);

  // Compute Samsung / system bottom bar floor clearance & write CSS vars
  const isKeyboardOpen = isKeyboardOpenReal || (!isMobileLayout && simKeyboard);
  const keyboardHeight = isKeyboardOpenReal
    ? keyboardHeightReal
    : !isMobileLayout && simKeyboard
    ? 250
    : 0;
  const dynamicBottomBar =
    !isMobileLayout && simSamsungNav ? 52 : dynamicBottomBarReal;

  // Floor inset for Samsung 3-button bar so floating bottom menu ALWAYS sits above it:
  // - samsung_buttons: explicit 52px floor
  // - auto: on Android mobile devices uses 48px floor automatically (clears transient 3-button overlay)
  // - gesture: 14px minimal floor
  const samsungFloor = useMemo(() => {
    if (navBarMode === 'samsung_buttons') return 52;
    if (navBarMode === 'gesture') return 14;
    // auto
    if (isAndroid || (isMobileLayout && typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0)) {
      return 48;
    }
    return 0;
  }, [navBarMode, isAndroid, isMobileLayout]);

  const effectiveBottomInset = Math.max(dynamicBottomBar, samsungFloor);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    root.style.setProperty('--dynamic-bottom-bar', `${dynamicBottomBar}px`);
    root.style.setProperty('--samsung-bar-floor', `${samsungFloor}px`);
  }, [dynamicBottomBar, samsungFloor]);

  const value = useMemo<MobileViewportState>(
    () => ({
      isMobileLayout,
      isAndroid,
      isKeyboardOpen,
      keyboardHeight,
      dynamicBottomBar,
      effectiveBottomInset,
      navBarMode,
      setNavBarMode,
      simSamsungNav,
      setSimSamsungNav,
      simKeyboard,
      setSimKeyboard,
      scrollActiveInputIntoView,
    }),
    [
      isMobileLayout,
      isAndroid,
      isKeyboardOpen,
      keyboardHeight,
      dynamicBottomBar,
      effectiveBottomInset,
      navBarMode,
      setNavBarMode,
      simSamsungNav,
      simKeyboard,
      scrollActiveInputIntoView,
    ]
  );

  return React.createElement(MobileViewportContext.Provider, { value }, children);
};

export function useMobileViewport(): MobileViewportState {
  return useContext(MobileViewportContext);
}
