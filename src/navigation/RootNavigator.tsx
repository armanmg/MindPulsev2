import React from 'react';
import { FloatingTabBar } from '../components/FloatingTabBar';
import { MoodFab } from '../components/MoodFab';
import { useNavigation } from './NavigationContext';
import { BackupScreen } from '../screens/BackupScreen';
import { BadToGoodScreen } from '../screens/BadToGoodScreen';
import { BrainDumpScreen } from '../screens/BrainDumpScreen';
import { ClicheManagerScreen } from '../screens/ClicheManagerScreen';
import { DecisionAuditScreen } from '../screens/DecisionAuditScreen';
import { FiveStepsScreen } from '../screens/FiveStepsScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { NotificationSettingsScreen } from '../screens/NotificationSettingsScreen';
import { PainPleasureDetailScreen } from '../screens/PainPleasureDetailScreen';
import { PainPleasureListScreen } from '../screens/PainPleasureListScreen';
import { PlanningScreen } from '../screens/PlanningScreen';
import { PolarisFieldsManagerScreen } from '../screens/PolarisFieldsManagerScreen';
import { PolarisScreen } from '../screens/PolarisScreen';
import { RoutineDailyScreen } from '../screens/RoutineDailyScreen';
import { RoutineManagerScreen } from '../screens/RoutineManagerScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { ToolsScreen } from '../screens/ToolsScreen';

export const RootNavigator: React.FC = () => {
  const { currentRoute, activeTab } = useNavigation();

  if (currentRoute.name === 'MainTabs') {
    return (
      <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden bg-[#0B0E17]">
        {activeTab === 'Home' && <HomeScreen />}
        {activeTab === 'Audit' && <DecisionAuditScreen />}
        {activeTab === 'Tools' && <ToolsScreen />}
        {activeTab === 'Polaris' && <PolarisScreen />}
        {activeTab === 'Planning' && <PlanningScreen />}
        <MoodFab />
        <FloatingTabBar />
      </div>
    );
  }

  switch (currentRoute.name) {
    case 'Settings':
      return <SettingsScreen />;
    case 'ClicheManager':
      return <ClicheManagerScreen />;
    case 'FiveSteps':
      return (
        <FiveStepsScreen
          initialMode={currentRoute.params?.initialMode}
          initialTitle={currentRoute.params?.initialTitle}
          initialStep1={currentRoute.params?.initialStep1}
          linkedBadToGoodId={currentRoute.params?.linkedBadToGoodId}
        />
      );
    case 'BadToGood':
      return <BadToGoodScreen initialMode={currentRoute.params?.initialMode} />;
    case 'PainPleasureList':
      return <PainPleasureListScreen />;
    case 'PainPleasureDetail':
      return (
        <PainPleasureDetailScreen
          decisionId={currentRoute.params?.decisionId}
          initialTitle={currentRoute.params?.initialTitle}
        />
      );
    case 'PolarisFieldsManager':
      return (
        <PolarisFieldsManagerScreen
          initialType={currentRoute.params?.initialType}
        />
      );
    case 'RoutineDaily':
      return (
        <RoutineDailyScreen initialType={currentRoute.params?.initialType} />
      );
    case 'RoutineManager':
      return (
        <RoutineManagerScreen initialType={currentRoute.params?.initialType} />
      );
    case 'NotificationSettings':
      return <NotificationSettingsScreen />;
    case 'BrainDump':
      return <BrainDumpScreen />;
    case 'Backup':
      return <BackupScreen />;
    default:
      return null;
  }
};
