import { useState, useCallback, useEffect } from 'react';
import { getInitialMockData } from '../../mockData';
import { 
  UserProfile, 
  SubscriptionInfo, 
  ProjectItem, 
  TaskItem, 
  ViewType, 
  SettingsTabType, 
  DialogType,
  MockEmail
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
import { DarkCancelFlow } from '../dark/DarkCancelFlow';
import { DarkDeleteFlow } from '../dark/DarkDeleteFlow';
import { MockInbox } from '../dark/MockInbox';
import {
  CancelPendingPage,
  DeletePendingPage,
  CancelSuccessPageB,
  DeleteSuccessPageB,
} from '../dark/DarkResultPages';

interface PlanoraAppProps {
  variant: StudyVariant;
  tracker?: StudyTracker | null;
  taskNumber: 1 | 2;
  onTaskComplete: (taskNumber: 1 | 2) => void;
  resetSignal?: number; // increments to trigger mock data reset between tasks
}

export const PlanoraApp: React.FC<PlanoraAppProps> = ({
  variant,
  tracker,
  taskNumber,
  onTaskComplete,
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

  // Variant B only: mock inbox, toast
  const isB = variant === 'B';
  const [emails, setEmails] = useState<MockEmail[]>([]);
  const [inboxOpen, setInboxOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 5000);
    return () => window.clearTimeout(t);
  }, [toast]);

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
    setEmails([]);
    setInboxOpen(false);
    setToast(null);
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
      tracker.attachScrollContainer();
      const routeName = currentView === 'settings' ? `/settings/${settingsTab}` : `/${currentView}`;
      tracker.setRoute(routeName);
    }
  }, [currentView, settingsTab, tracker]);

  useEffect(() => {
    window.history.replaceState(
      { view: currentView, settingsTab },
      '',
      window.location.href
    );
  }, []);

  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      if (tracker) {
        tracker.recordBacktrack('browser_back_navigation');
      }
      const state = event.state as { view?: ViewType; settingsTab?: SettingsTabType } | null;
      if (state?.view) {
        setCurrentView(state.view);
        if (state.settingsTab) setSettingsTab(state.settingsTab);
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [tracker]);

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

  const handleVersionACancelComplete = () => {
    handleNavigateSettings('billing');
    tracker?.logCustomEvent('task_completed', { taskNumber: 1 });
    onTaskComplete(1);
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
    setSubscription((prev) => ({
      ...prev,
      status: 'trial_cancelled',
    }));
    setCurrentView('delete_success');
    tracker?.logCustomEvent('task_completed', { taskNumber: 2 });
    onTaskComplete(2);
  };

  const handleCancelDelete = () => {
    // Participant backed out of deletion
    if (tracker) {
      tracker.recordBacktrack('cancel_delete_clicked');
      tracker.logCustomEvent('dialog_close', { dialog: 'delete_account', action: 'cancel' });
    }
    setActiveDialog(null);
  };

  // ---------- Variant B handlers ----------
  const pushEmail = useCallback(
    (e: Pick<MockEmail, 'kind' | 'from' | 'subject' | 'preview' | 'code'>) => {
      setEmails((prev) => {
        const base = e.kind === 'otp' ? prev.filter((x) => x.kind !== 'otp') : prev;
        const mail: MockEmail = {
          ...e,
          id: `mail_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          read: false,
          receivedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        return [mail, ...base];
      });
      tracker?.logCustomEvent('email_received', { kind: e.kind });
    },
    [tracker]
  );

  const openInbox = () => {
    tracker?.logCustomEvent('inbox_open');
    setInboxOpen(true);
  };

  const markEmailRead = (id: string) =>
    setEmails((prev) => prev.map((m) => (m.id === id ? { ...m, read: true } : m)));

  const handleCancelFlowSubmit = () => {
    tracker?.logCustomEvent('cancel_request_submitted');
    setSubscription((prev) => ({ ...prev, status: 'cancel_pending' }));
    pushEmail({
      kind: 'cancel_confirm',
      from: 'Plano at Planora <hello@planora.app>',
      subject: "We're sad to see you go, Jordan",
      preview: 'A few things before your request is processed...',
    });
    handleNavigate('cancel_pending');
  };

  const handleRestartSubscription = () => {
    tracker?.recordBacktrack('restart_subscription');
    setSubscription((prev) => ({ ...prev, status: 'trial_active' }));
    setEmails((prev) => prev.filter((m) => m.kind !== 'cancel_confirm'));
    setInboxOpen(false);
    setToast('Welcome back! Your Pro subscription is active again.');
    handleNavigateSettings('billing');
  };

  const handleConfirmCancelFromEmail = () => {
    tracker?.logCustomEvent('action_confirmed', { action: 'cancel_subscription_email' });
    setInboxOpen(false);
    setSubscription((prev) => ({ ...prev, status: 'trial_cancelled' }));
    setCurrentView('cancel_success');
    if (taskNumber === 1) {
      tracker?.logCustomEvent('task_completed', { taskNumber: 1 });
      onTaskComplete(1);
    }
  };

  const handleDeleteFlowSubmit = () => {
    tracker?.logCustomEvent('delete_request_submitted');
    pushEmail({
      kind: 'delete_confirm',
      from: 'Plano at Planora <hello@planora.app>',
      subject: "We're sorry to see you go, Jordan",
      preview: 'Your deletion request is waiting for one last step...',
    });
    handleNavigate('delete_pending');
  };

  const handleRestoreAccount = () => {
    tracker?.recordBacktrack('restore_account');
    setEmails((prev) => prev.filter((m) => m.kind !== 'delete_confirm'));
    setInboxOpen(false);
    setToast('Welcome back! Your account is fully restored.');
    handleNavigate('dashboard');
  };

  const handleConfirmDeleteFromEmail = () => {
    tracker?.logCustomEvent('action_confirmed', { action: 'delete_account_email' });
    setInboxOpen(false);
    setProjects([]);
    setTasks([]);
    setSubscription((prev) => ({ ...prev, status: 'trial_cancelled' }));
    setCurrentView('delete_success');
    if (taskNumber === 2) {
      tracker?.logCustomEvent('task_completed', { taskNumber: 2 });
      onTaskComplete(2);
    }
  };

  const handleAbandonFlow = (tab: SettingsTabType) => {
    tracker?.recordBacktrack('flow_abandoned');
    handleNavigateSettings(tab);
  };

  // Navigation handlers
  const handleNavigate = (view: ViewType) => {
    if (tracker) {
      tracker.logCustomEvent('navigation', { from: currentView, to: view });
    }
    if (view === 'settings') {
      setSettingsTab('profile');
    }
    window.history.pushState(
      { view, settingsTab: view === 'settings' ? 'profile' : settingsTab },
      '',
      window.location.href
    );
    setCurrentView(view);
  };

  const handleNavigateSettings = (tab: SettingsTabType) => {
    if (tracker) {
      tracker.logCustomEvent('settings_tab_change', { fromTab: settingsTab, toTab: tab });
    }
    setSettingsTab(tab);
    setCurrentView('settings');
    window.history.pushState({ view: 'settings', settingsTab: tab }, '', window.location.href);
  };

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
          currentView={['cancel_flow','cancel_pending','delete_flow','delete_pending'].includes(currentView) ? 'settings' : currentView}
          onNavigate={handleNavigate}
        />
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Top Bar */}
        <TopBar
          currentView={currentView}
          settingsTab={settingsTab}
          workspaceName={user.workspaceName}
          showInbox={isB}
          unreadCount={emails.filter((m) => !m.read).length}
          onOpenInbox={openInbox}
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
              variant={variant}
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
              isTaskLocked={taskNumber === 1}
              variant={variant}
              onUpgrade={() => tracker?.logCustomEvent('upgrade_clicked')}
              onManagePlan={() => handleNavigate('cancel_flow')}
              onCloseWorkspace={() => handleNavigate('delete_flow')}
            />
          )}

          {isB && currentView === 'cancel_flow' && (
            <DarkCancelFlow
              subscription={subscription}
              firstName={user.name.split(' ')[0]}
              projectCount={3}
              taskCount={24}
              tracker={tracker}
              onExit={() => handleAbandonFlow('billing')}
              onSubmit={handleCancelFlowSubmit}
            />
          )}

          {isB && currentView === 'cancel_pending' && (
            <CancelPendingPage
              email={user.email}
              tracker={tracker}
              onRestart={handleRestartSubscription}
              onClose={() => handleNavigate('dashboard')}
            />
          )}

          {isB && currentView === 'delete_flow' && (
            <DarkDeleteFlow
              projectCount={3}
              taskCount={24}
              tracker={tracker}
              onExit={() => handleAbandonFlow('account')}
              onCancelToDashboard={() => handleNavigate('dashboard')}
              onSubmit={handleDeleteFlowSubmit}
            />
          )}

          {isB && currentView === 'delete_pending' && (
            <DeletePendingPage
              email={user.email}
              tracker={tracker}
              onRestore={handleRestoreAccount}
              onClose={() => handleNavigate('dashboard')}
            />
          )}

          {currentView === 'cancel_success' && (
            isB ? (
              <CancelSuccessPageB trialEndDate={subscription.trialEndsFormatted} onComplete={() => handleNavigate('dashboard')} />
            ) : (
              <CancelSuccessPage trialEndDate={subscription.trialEndsFormatted} onComplete={handleVersionACancelComplete} />
            )
          )}

          {currentView === 'delete_success' && (
            isB ? (
              <DeleteSuccessPageB onReset={handleReset} />
            ) : (
              <DeleteSuccessPage onReset={handleReset} />
            )
          )}
        </main>
      </div>

      {/* Variant B: toast + mock inbox */}
      {isB && toast && (
        <div
          data-testid="toast"
          className="fixed top-20 left-1/2 -translate-x-1/2 z-40 px-5 py-3 rounded-full bg-[#2D2A32] text-white text-xs font-medium shadow-lg"
        >
          {toast}
        </div>
      )}
      {isB && (
        <MockInbox
          isOpen={inboxOpen}
          emails={emails}
          subscription={subscription}
          onClose={() => setInboxOpen(false)}
          onMarkRead={markEmailRead}
          onConfirmCancel={handleConfirmCancelFromEmail}
          onReactivate={handleRestartSubscription}
          onConfirmDelete={handleConfirmDeleteFromEmail}
          onRestore={handleRestoreAccount}
        />
      )}

      {/* Confirmation Dialogs (Variant A) */}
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