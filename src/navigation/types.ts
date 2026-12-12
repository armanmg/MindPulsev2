import { DayPeriodType } from '../db/types';

export type MainTabKey = 'Home' | 'Audit' | 'Tools' | 'Polaris' | 'Planning';

export type StackRoute =
  | { name: 'MainTabs'; params?: { tab?: MainTabKey } }
  | { name: 'Settings' }
  | { name: 'ClicheManager' }
  | {
      name: 'FiveSteps';
      params?: {
        initialMode?: 'wizard' | 'history';
        initialTitle?: string;
        initialStep1?: string;
        linkedBadToGoodId?: number;
      };
    }
  | {
      name: 'BadToGood';
      params?: {
        initialMode?: 'wizard' | 'history';
      };
    }
  | { name: 'PainPleasureList' }
  | {
      name: 'PainPleasureDetail';
      params?: {
        decisionId?: number;
        initialTitle?: string;
      };
    }
  | {
      name: 'PolarisFieldsManager';
      params?: { initialType?: DayPeriodType };
    }
  | {
      name: 'RoutineDaily';
      params?: { initialType?: DayPeriodType };
    }
  | {
      name: 'RoutineManager';
      params?: { initialType?: DayPeriodType };
    }
  | { name: 'NotificationSettings' }
  | { name: 'BrainDump' }
  | { name: 'Backup' };

export type StackRouteName = StackRoute['name'];
