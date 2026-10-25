import { useState, useCallback, useEffect } from 'react';
import { getInitialMockData } from '../../mockData';
import { 
  UserProfile, 
  SubscriptionInfo, 
  ProjectItem, 
  TaskItem, 
  ViewType, 
  SettingsTabType, 
  DialogType 
} from '../../types';
import { StudyVariant } from '../../study.config';
import { StudyTracker } from '../../lib/tracker';
import { Sidebar } from '../Sidebar';
import { TopBar } from '../TopBar';
import { DashboardPage } from '../DashboardPage';
import { SettingsPage } from '../SettingsPage';
import { CancelConfirmDialog } from '../CancelConfirmDialog';
import { DeleteConfirmDialog } from '../DeleteConfirmDialog';
import { CancelSuccessPage } from '../CancelSuccessPage';
import { DeleteSuccessPage } from '../DeleteSuccessPage';

interface PlanoraAppProps {
  variant: StudyVariant;
  tracker?: StudyTracker | null;
  onStatusChange?: (status: { isCancelled: boolean; isDeleted: boolean }) => void;
  resetSignal?: number; // increments to trigger mock data reset between tasks
}

export const PlanoraApp: React.FC<PlanoraAppProps> = ({
  variant,
  tracker,
  onStatusChange,
  resetSignal = 0,
}) => {
  // Initialize mock dataset
  const [initialData] = useState(() => getInitialMockData());
  const [user, setUser] = useState<UserProfile>(initialData.user);
  const [subscription, setSubscription] = useState<SubscriptionInfo>(initialData.subscription);
  const [projects, setProjects] = useState<ProjectItem[]>(initialData.projects);
  const [tasks, setTasks] = useState<TaskItem[]>(initialData.tasks);

  // Navigation & Dialog states
  const [currentView, setCurrentView] = useState<ViewType>('dashboard');
  const [settingsTab, setSettingsTab] = useState<SettingsTabType>('profile');
  const [activeDialog, setActiveDialog] = useState<DialogType>(null);
  const [isDeleted, setIsDeleted] = useState(false);

  // Notify parent of cancellation or deletion state
  useEffect(() => {
    if (onStatusChange) {
      onStatusChange({
        isCancelled: subscription.status === 'trial_cancelled',
        isDeleted,
      });
    }
  }, [subscription.status, isDeleted, onStatusChange]);

  // Reset helper
  const handleReset = useCallback(() => {
    const fresh = getInitialMockData();
    setUser(fresh.user);
    setSubscription(fresh.subscription);
    setProjects(fresh.projects);
    setTasks(fresh.tasks);
    setCurrentView('dashboard');
    setSettingsTab('profile');
    setActiveDialog(null);
    setIsDeleted(false);
  }, []);

  // Listen to external resetSignal (e.g. between Task 1 and Task 2)
  useEffect(() => {
    if (resetSignal > 0) {
      handleReset();
    }
  }, [resetSignal, handleReset]);

  // Track route/view changes
  useEffect(() => {
    if (tracker) {
      const routeName = currentView === 'settings' ? `/settings/${settingsTab}` : `/${currentView}`;
      tracker.setRoute(routeName);
    }
  }, [currentView, settingsTab, tracker]);

  // Flow 1: Cancel subscription actions
  const handleOpenCancelDialog = () => {
    if (tracker) {
      tracker.logCustomEvent('dialog_open', { dialog: 'cancel_subscription' });
    }
    setActiveDialog('cancel_subscription');
  };

  const handleConfirmCancelSubscription = () => {
    if (tracker) {
      tracker.logCustomEvent('action_confirmed', { action: 'cancel_subscription' });
    }
    setActiveDialog(null);
    setSubscription((prev) => ({
      ...prev,
      status: 'trial_cancelled',
    }));
    setCurrentView('cancel_success');
  };

  const handleKeepSubscription = () => {
    // Participant decided not to cancel / backed out
    if (tracker) {
      tracker.recordBacktrack('keep_subscription_clicked');
      tracker.logCustomEvent('dialog_close', { dialog: 'cancel_subscription', action: 'keep' });
    }
    setActiveDialog(null);
  };

  // Flow 2: Delete account actions
  const handleOpenDeleteDialog = () => {
    if (tracker) {
      tracker.logCustomEvent('dialog_open', { dialog: 'delete_account' });
    }
    setActiveDialog('delete_account');
  };

  const handleConfirmDeleteAccount = () => {
    if (tracker) {
      tracker.logCustomEvent('action_confirmed', { action: 'delete_account' });
    }
    setActiveDialog(null);
    setProjects([]);
    setTasks([]);
    setIsDeleted(true);
    setSubscription((prev) => ({
      ...prev,
      status: 'trial_cancelled',
    }));
    setCurrentView('delete_success');
  };

  const handleCancelDelete = () => {
    // Participant backed out of deletion
    if (tracker) {
      tracker.recordBacktrack('cancel_delete_clicked');
      tracker.logCustomEvent('dialog_close', { dialog: 'delete_account', action: 'cancel' });
    }
    setActiveDialog(null);
  };

  // Navigation handlers
  const handleNavigate = (view: ViewType) => {
    if (tracker) {
      tracker.logCustomEvent('navigation', { from: currentView, to: view });
    }
    setCurrentView(view);
  };

  const handleNavigateSettings = (tab: SettingsTabType) => {
    if (tracker) {
      tracker.logCustomEvent('settings_tab_change', { fromTab: settingsTab, toTab: tab });
    }
    setSettingsTab(tab);
    setCurrentView('settings');
  };

  // Note: Variant "A" is the honest baseline version.
  // In variant "B", other custom components or flows can be conditionally rendered based on variant prop.
  return (
    <div 
      id="planora-app"
      data-testid="planora-app"
      data-variant={variant}
      className="flex h-full w-full overflow-hidden bg-[#FAF8F5] text-[#2D2A32]"
    >
      {/* Left Sidebar */}
      {currentView !== 'delete_success' && (
        <Sidebar
          user={user}
          subscription={subscription}
          projects={projects}
          currentView={currentView}
          onNavigate={handleNavigate}
        />
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Top Bar */}
        <TopBar
          currentView={currentView}
          settingsTab={settingsTab}
          onReset={handleReset}
          workspaceName={user.workspaceName}
        />

        {/* Scrollable Viewport */}
        <main 
          id="main-content-viewport"
          data-testid="main-content-viewport"
          className="flex-1 overflow-y-auto"
        >
          {currentView === 'dashboard' && (
            <DashboardPage
              user={user}
              subscription={subscription}
              projects={projects}
              tasks={tasks}
              onNavigateSettings={handleNavigateSettings}
              onNavigate={handleNavigate}
            />
          )}

          {currentView === 'settings' && (
            <SettingsPage
              user={user}
              subscription={subscription}
              projects={projects}
              tasks={tasks}
              activeTab={settingsTab}
              onTabChange={setSettingsTab}
              onOpenCancelDialog={handleOpenCancelDialog}
              onOpenDeleteDialog={handleOpenDeleteDialog}
            />
          )}

          {currentView === 'cancel_success' && (
            <CancelSuccessPage
              trialEndDate={subscription.trialEndsFormatted}
              onNavigateSettings={handleNavigateSettings}
              onNavigate={handleNavigate}
            />
          )}

          {currentView === 'delete_success' && (
            <DeleteSuccessPage onReset={handleReset} />
          )}
        </main>
      </div>

      {/* Confirmation Dialogs */}
      <CancelConfirmDialog
        isOpen={activeDialog === 'cancel_subscription'}
        trialEndDate={subscription.trialEndsFormatted}
        onConfirmCancel={handleConfirmCancelSubscription}
        onKeepSubscription={handleKeepSubscription}
      />

      <DeleteConfirmDialog
        isOpen={activeDialog === 'delete_account'}
        projectCount={3}
        taskCount={24}
        onConfirmDelete={handleConfirmDeleteAccount}
        onCancel={handleCancelDelete}
      />
    </div>
  );
};
