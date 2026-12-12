import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';
import { MainTabKey, StackRoute } from './types';

interface NavigationContextValue {
  stack: StackRoute[];
  currentRoute: StackRoute;
  activeTab: MainTabKey;
  setActiveTab: (tab: MainTabKey) => void;
  navigate: <T extends StackRoute>(route: T) => void;
  goBack: () => void;
  resetToTab: (tab: MainTabKey) => void;
}

const NavigationContext = createContext<NavigationContextValue>({
  stack: [{ name: 'MainTabs' }],
  currentRoute: { name: 'MainTabs' },
  activeTab: 'Home',
  setActiveTab: () => {},
  navigate: () => {},
  goBack: () => {},
  resetToTab: () => {},
});

export const NavigationProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [stack, setStack] = useState<StackRoute[]>([{ name: 'MainTabs' }]);
  const [activeTab, setActiveTab] = useState<MainTabKey>('Home');

  const navigate = useCallback((route: StackRoute) => {
    if (route.name === 'MainTabs') {
      if (route.params?.tab) {
        setActiveTab(route.params.tab);
      }
      setStack([{ name: 'MainTabs' }]);
      return;
    }
    setStack((prev) => [...prev, route]);
  }, []);

  const goBack = useCallback(() => {
    setStack((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
  }, []);

  const resetToTab = useCallback((tab: MainTabKey) => {
    setActiveTab(tab);
    setStack([{ name: 'MainTabs' }]);
  }, []);

  const currentRoute = stack[stack.length - 1] ?? { name: 'MainTabs' };

  const value = useMemo<NavigationContextValue>(
    () => ({
      stack,
      currentRoute,
      activeTab,
      setActiveTab,
      navigate,
      goBack,
      resetToTab,
    }),
    [stack, currentRoute, activeTab, navigate, goBack, resetToTab]
  );

  return (
    <NavigationContext.Provider value={value}>
      {children}
    </NavigationContext.Provider>
  );
};

export function useNavigation(): NavigationContextValue {
  return useContext(NavigationContext);
}
