import React from 'react';
import { Mail } from 'lucide-react';
import { ViewType, SettingsTabType } from '../types';

interface TopBarProps {
  currentView: ViewType;
  settingsTab: SettingsTabType;
  workspaceName: string;
  showInbox?: boolean;
  unreadCount?: number;
  onOpenInbox?: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  currentView,
  settingsTab,
  workspaceName,
  showInbox = false,
  unreadCount = 0,
  onOpenInbox,
}) => {
  const getBreadcrumbTitle = () => {
    switch (currentView) {
      case 'dashboard':
        return 'Dashboard';
      case 'settings':
        if (settingsTab === 'billing') return showInbox ? 'Settings / Plan & Perks' : 'Settings / Billing';
        if (settingsTab === 'account') return 'Settings / Account';
        return 'Settings / Profile';
      case 'cancel_flow':
        return 'Settings / Plan & Perks / Manage plan';
      case 'cancel_pending':
        return 'Settings / Plan & Perks';
      case 'delete_flow':
        return 'Settings / Account / Workspace';
      case 'delete_pending':
        return 'Account';
      case 'cancel_success':
        return 'Subscription Cancelled';
      case 'delete_success':
        return 'Account Deleted';
      default:
        return 'Workspace';
    }
  };

  return (
    <header
      id="app-topbar"
      data-testid="app-topbar"
      className="h-16 bg-white border-b border-[#EBE7DF] px-8 flex items-center justify-between shrink-0 select-none"
    >
      {/* Breadcrumb / Title */}
      <div className="flex items-center gap-3">
        <span className="text-xs font-medium text-[#8C867F]">
          {workspaceName}
        </span>
        <span className="text-[#C4BDB4] text-xs">/</span>
        <h1 
          id="topbar-title" 
          data-testid="topbar-title"
          className="text-sm font-semibold text-[#2D2A32]"
        >
          {getBreadcrumbTitle()}
        </h1>
      </div>

      {showInbox && (
        <button
          type="button"
          id="btn-open-inbox"
          data-testid="btn-open-inbox"
          onClick={onOpenInbox}
          className="relative p-2 rounded-xl text-[#6F6A62] hover:bg-[#F5F2EB] cursor-pointer"
          aria-label="Open inbox"
        >
          <Mail className="w-5 h-5" />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 min-w-[14px] h-[14px] px-1 rounded-full bg-[#6958BF] text-white text-[9px] font-bold flex items-center justify-center">
              {unreadCount}
            </span>
          )}
        </button>
      )}
    </header>
  );
};
