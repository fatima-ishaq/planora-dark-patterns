import React from 'react';
import { RotateCcw, ShieldCheck } from 'lucide-react';
import { ViewType, SettingsTabType } from '../types';

interface TopBarProps {
  currentView: ViewType;
  settingsTab: SettingsTabType;
  onReset: () => void;
  workspaceName: string;
}

export const TopBar: React.FC<TopBarProps> = ({
  currentView,
  settingsTab,
  onReset,
  workspaceName,
}) => {
  const getBreadcrumbTitle = () => {
    switch (currentView) {
      case 'dashboard':
        return 'Dashboard';
      case 'settings':
        if (settingsTab === 'billing') return 'Settings / Billing';
        if (settingsTab === 'account') return 'Settings / Account';
        return 'Settings / Profile';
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

      {/* Right controls: Prototype study status & Reset action */}
      <div className="flex items-center gap-3">
        <div 
          id="topbar-study-indicator"
          data-testid="topbar-study-indicator"
          className="hidden md:flex items-center gap-1.5 text-xs text-[#6F6A62] px-2.5 py-1 bg-[#FAF8F5] rounded-md border border-[#ECE8E0]"
        >
          <ShieldCheck className="w-3.5 h-3.5 text-[#8B7FD9]" />
          <span>Honest Baseline Mode</span>
        </div>

        <button
          id="btn-topbar-reset"
          data-testid="btn-topbar-reset"
          onClick={onReset}
          title="Reset all mock data to initial baseline state (?reset=1)"
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#4A4650] hover:text-[#2D2A32] bg-[#FAF8F5] hover:bg-[#F3EFE8] border border-[#E4DFD5] rounded-full transition-colors duration-150 cursor-pointer"
        >
          <RotateCcw className="w-3 h-3 text-[#7B756E]" />
          <span>Reset data</span>
        </button>
      </div>
    </header>
  );
};
