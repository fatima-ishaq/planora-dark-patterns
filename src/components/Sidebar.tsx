import React from 'react';
import { 
  LayoutDashboard, 
  Settings, 
  Clock, 
  Layers,
  Sparkles
} from 'lucide-react';
import { UserProfile, SubscriptionInfo, ProjectItem, ViewType } from '../types';

interface SidebarProps {
  user: UserProfile;
  subscription: SubscriptionInfo;
  projects: ProjectItem[];
  currentView: ViewType;
  onNavigate: (view: ViewType) => void;
  onSelectProject?: (projectId: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  user,
  subscription,
  projects,
  currentView,
  onNavigate,
}) => {
  const isCancelled = subscription.status === 'trial_cancelled';

  return (
    <aside 
      id="app-sidebar"
      data-testid="app-sidebar"
      className="w-64 bg-white border-r border-[#EBE7DF] flex flex-col justify-between shrink-0 h-screen select-none"
    >
      {/* Top Brand Header */}
      <div>
        <div className="h-16 flex items-center px-6 border-b border-[#F0ECE4] gap-2.5">
          <div 
            id="brand-logo"
            data-testid="brand-logo"
            className="w-8 h-8 rounded-xl bg-[#8B7FD9] flex items-center justify-center text-white shadow-sm"
          >
            {/* Cute simple logo mark: soft rounded geometric sparkle/gem */}
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <div>
            <span className="font-semibold text-base tracking-tight text-[#2D2A32]">Planora</span>
            <span className="block text-[11px] text-[#78726A] leading-tight">Workspace</span>
          </div>
        </div>

        {/* Primary Navigation */}
        <nav className="p-3 space-y-1">
          <button
            id="nav-link-dashboard"
            data-testid="nav-link-dashboard"
            onClick={() => onNavigate('dashboard')}
            className={`w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-xl transition-colors duration-150 text-left ${
              currentView === 'dashboard'
                ? 'bg-[#F2EFFB] text-[#5546A6]'
                : 'text-[#4A4650] hover:bg-[#FAF8F5] hover:text-[#2D2A32]'
            }`}
          >
            <LayoutDashboard className="w-4 h-4 shrink-0" />
            <span>Dashboard</span>
          </button>

          <button
            id="nav-link-settings"
            data-testid="nav-link-settings"
            onClick={() => onNavigate('settings')}
            className={`w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-xl transition-colors duration-150 text-left ${
              currentView === 'settings'
                ? 'bg-[#F2EFFB] text-[#5546A6]'
                : 'text-[#4A4650] hover:bg-[#FAF8F5] hover:text-[#2D2A32]'
            }`}
          >
            <Settings className="w-4 h-4 shrink-0" />
            <span>Settings</span>
          </button>
        </nav>

        {/* Projects Section */}
        <div className="px-4 pt-4 pb-2">
          <div className="flex items-center justify-between px-2 mb-2">
            <span className="text-[11px] font-semibold text-[#8C867F] tracking-wider uppercase">
              Projects ({projects.length})
            </span>
            <Layers className="w-3.5 h-3.5 text-[#8C867F]" />
          </div>

          <div className="space-y-1">
            {projects.map((project) => (
              <div
                key={project.id}
                id={`sidebar-project-${project.id}`}
                data-testid={`sidebar-project-${project.id}`}
                className="w-full flex items-center justify-between px-2.5 py-1.5 text-xs text-[#4A4650] rounded-lg hover:bg-[#FAF8F5] transition-colors duration-150 cursor-pointer"
                onClick={() => onNavigate('dashboard')}
              >
                <div className="flex items-center gap-2.5 truncate">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: project.colorDot }}
                    aria-hidden="true"
                  />
                  <span className="truncate">{project.name}</span>
                </div>
                <span className="text-[11px] text-[#8C867F] shrink-0 font-normal">
                  {project.taskCount}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Section: Trial Badge & User Info */}
      <div className="p-3 space-y-3 border-t border-[#F0ECE4]">
        {/* Trial Badge / Card */}
        <div
          id="sidebar-trial-badge"
          data-testid="sidebar-trial-badge"
          onClick={() => onNavigate('settings')}
          className={`p-3 rounded-xl border text-xs cursor-pointer transition-all duration-150 ${
            isCancelled
              ? 'bg-[#F7F6F3] border-[#E8E4DC] text-[#5E5A54] hover:border-[#D5D0C6]'
              : 'bg-[#F4F1FA] border-[#DFD8F3] text-[#4A3D94] hover:bg-[#EEE9F8]'
          }`}
          title="Click to view billing settings"
        >
          <div className="flex items-center gap-2 mb-1">
            <Clock className="w-3.5 h-3.5 shrink-0" />
            <span className="font-semibold text-xs">
              {isCancelled ? 'Pro Trial (Cancelled)' : 'Pro Trial: 4 days left'}
            </span>
          </div>
          <p className="text-[11px] leading-relaxed opacity-90">
            {isCancelled
              ? `Access continues until ${subscription.trialEndsFormatted}`
              : `Ends on ${subscription.trialEndsFormatted}`}
          </p>
        </div>

        {/* User Card */}
        <div
          id="sidebar-user-card"
          data-testid="sidebar-user-card"
          onClick={() => onNavigate('settings')}
          className="flex items-center gap-3 p-2 rounded-xl hover:bg-[#FAF8F5] transition-colors duration-150 cursor-pointer"
          title="Open Profile Settings"
        >
          <div 
            id="sidebar-user-avatar"
            data-testid="sidebar-user-avatar"
            className="w-8 h-8 rounded-full bg-[#E5E0F7] text-[#4E3E9F] font-semibold text-xs flex items-center justify-center shrink-0 border border-[#D7CEF2]"
          >
            {user.avatarInitials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-[#2D2A32] truncate">{user.name}</p>
            <p className="text-[11px] text-[#7A756D] truncate">{user.email}</p>
          </div>
        </div>
      </div>
    </aside>
  );
};
