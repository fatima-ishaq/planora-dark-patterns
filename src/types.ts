export interface UserProfile {
  name: string;
  email: string;
  role: string;
  workspaceName: string;
  avatarInitials: string;
}

export interface SubscriptionInfo {
  planName: string;
  status: 'trial_active' | 'cancel_pending' | 'trial_cancelled';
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

export type ViewType =
  | 'dashboard'
  | 'settings'
  | 'cancel_success'
  | 'delete_success'
  | 'cancel_flow'
  | 'cancel_pending'
  | 'delete_flow'
  | 'delete_pending';
export type SettingsTabType = 'profile' | 'billing' | 'account';
export type DialogType = null | 'cancel_subscription' | 'delete_account';

export type MockEmailKind = 'cancel_confirm' | 'otp' | 'delete_confirm';

export interface MockEmail {
  id: string;
  kind: MockEmailKind;
  from: string;
  subject: string;
  preview: string;
  receivedAt: string;
  read: boolean;
  code?: string;
}
