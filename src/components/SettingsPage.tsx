import React from 'react';
import { User, CreditCard, Shield } from 'lucide-react';
import { 
  UserProfile, 
  SubscriptionInfo, 
  ProjectItem, 
  TaskItem, 
  SettingsTabType 
} from '../types';
import { ProfileTab } from './ProfileTab';
import { BillingTab } from './BillingTab';
import { AccountTab } from './AccountTab';
import { BillingTabB } from './dark/BillingTabB';
import { AccountTabB } from './dark/AccountTabB';
import { StudyVariant } from '../study.config';

interface SettingsPageProps {
  user: UserProfile;
  subscription: SubscriptionInfo;
  projects: ProjectItem[];
  tasks: TaskItem[];
  activeTab: SettingsTabType;
  onTabChange: (tab: SettingsTabType) => void;
  onOpenCancelDialog: () => void;
  onOpenDeleteDialog: () => void;
  isTaskLocked: boolean;
  variant?: StudyVariant;
  onUpgrade?: () => void;
  onManagePlan?: () => void;
  onCloseWorkspace?: () => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  user,
  subscription,
  projects,
  tasks,
  activeTab,
  onTabChange,
  onOpenCancelDialog,
  onOpenDeleteDialog,
  isTaskLocked,
  variant = 'A',
  onUpgrade,
  onManagePlan,
  onCloseWorkspace,
}) => {
  return (
    <div 
      id="page-settings"
      data-testid="page-settings"
      className="max-w-4xl mx-auto px-8 py-8 space-y-6"
    >
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-[#2D2A32]">Settings</h2>
        <p className="text-xs text-[#736E66] mt-1">
          Manage your personal profile, subscription billing, and workspace account preferences.
        </p>
      </div>

      {/* Tabs Bar */}
      <div 
        id="settings-tabs-container"
        data-testid="settings-tabs-container"
        className="flex items-center gap-1 border-b border-[#E6E1D8] pb-px"
      >
        <button
          id="tab-profile"
          data-testid="tab-profile"
          onClick={() => onTabChange('profile')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-medium border-b-2 transition-all duration-150 cursor-pointer ${
            activeTab === 'profile'
              ? 'border-[#8B7FD9] text-[#2D2A32] font-semibold'
              : 'border-transparent text-[#706B62] hover:text-[#2D2A32] hover:border-[#D5D0C6]'
          }`}
        >
          <User className="w-3.5 h-3.5" />
          <span>Profile</span>
        </button>

        <button
          id="tab-billing"
          data-testid="tab-billing"
          onClick={() => onTabChange('billing')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-medium border-b-2 transition-all duration-150 cursor-pointer ${
            activeTab === 'billing'
              ? 'border-[#8B7FD9] text-[#2D2A32] font-semibold'
              : 'border-transparent text-[#706B62] hover:text-[#2D2A32] hover:border-[#D5D0C6]'
          }`}
        >
          <CreditCard className="w-3.5 h-3.5" />
          <span>{variant === 'B' ? 'Plan & Perks' : 'Billing'}</span>
        </button>

        <button
          id="tab-account"
          data-testid="tab-account"
          onClick={() => onTabChange('account')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-medium border-b-2 transition-all duration-150 cursor-pointer ${
            activeTab === 'account'
              ? 'border-[#8B7FD9] text-[#2D2A32] font-semibold'
              : 'border-transparent text-[#706B62] hover:text-[#2D2A32] hover:border-[#D5D0C6]'
          }`}
        >
          <Shield className="w-3.5 h-3.5" />
          <span>Account</span>
        </button>
      </div>

      {/* Tab Content */}
      <div className="pt-2">
        {activeTab === 'profile' && <ProfileTab user={user} />}
        {activeTab === 'billing' && variant === 'B' && (
          <BillingTabB
            subscription={subscription}
            onUpgrade={onUpgrade ?? (() => {})}
            onManagePlan={onManagePlan ?? (() => {})}
          />
        )}
        {activeTab === 'billing' && variant !== 'B' && (
          <BillingTab
            subscription={subscription}
            onOpenCancelDialog={onOpenCancelDialog}
          />
        )}
        {activeTab === 'account' && variant === 'B' && (
          <AccountTabB
            projects={projects}
            tasks={tasks}
            subscription={subscription}
            onCloseWorkspace={onCloseWorkspace ?? (() => {})}
            isTaskLocked={isTaskLocked}
          />
        )}
        {activeTab === 'account' && variant !== 'B' && (
          <AccountTab
            projects={projects}
            tasks={tasks}
            onOpenDeleteDialog={onOpenDeleteDialog}
            isTaskLocked={isTaskLocked}
          />
        )}
      </div>
    </div>
  );
};
