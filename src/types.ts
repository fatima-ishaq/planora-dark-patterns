export interface UserProfile {
  name: string;
  email: string;
  role: string;
  workspaceName: string;
  avatarInitials: string;
}

export interface SubscriptionInfo {
  planName: string;
  status: 'trial_active' | 'trial_cancelled';
  trialStartedFormatted: string;
  trialEndsFormatted: string;
  daysRemaining: number;
  monthlyAmount: string;
  firstChargeDateFormatted: string;
}

export interface ProjectItem {
  id: string;
  name: string;
  category: string;
  taskCount: number;
  completedTasks: number;
  colorDot: string;
  lastUpdated: string;
}

export interface TaskItem {
  id: string;
  projectId: string;
  projectName: string;
  title: string;
  status: 'todo' | 'in_progress' | 'completed';
  priority: 'low' | 'medium' | 'high';
  dueDate: string;
}

export type ViewType = 'dashboard' | 'settings' | 'cancel_success' | 'delete_success';
export type SettingsTabType = 'profile' | 'billing' | 'account';
export type DialogType = null | 'cancel_subscription' | 'delete_account';
