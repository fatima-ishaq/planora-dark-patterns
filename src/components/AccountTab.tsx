import React from 'react';
import { 
  Database, 
  Trash2, 
  ShieldAlert, 
  HardDrive 
} from 'lucide-react';
import { ProjectItem, TaskItem } from '../types';

interface AccountTabProps {
  projects: ProjectItem[];
  tasks: TaskItem[];
  onOpenDeleteDialog: () => void;
  isTaskLocked: boolean;
}

export const AccountTab: React.FC<AccountTabProps> = ({
  projects,
  tasks,
  onOpenDeleteDialog,
  isTaskLocked,
}) => {
  return (
    <div 
      id="tab-content-account"
      data-testid="tab-content-account"
      className="space-y-6"
    >
      {/* Workspace Data Summary Card */}
      <div 
        id="card-stored-data"
        data-testid="card-stored-data"
        className="bg-white rounded-2xl border border-[#EBE7DF] p-6 shadow-[0_2px_10px_rgba(45,42,50,0.03)] space-y-5"
      >
        <div className="flex items-center gap-2 pb-4 border-b border-[#F0ECE4]">
          <Database className="w-4 h-4 text-[#8B7FD9]" />
          <h3 className="text-base font-semibold text-[#2D2A32]">Stored Workspace Data</h3>
        </div>

        <p className="text-xs text-[#706B62] leading-relaxed">
          The following resources are currently associated with your Planora account:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#EBE7DF] flex items-center justify-between">
            <div>
              <span className="text-xs text-[#7E7972] block">Active Projects</span>
              <span id="text-stored-projects-count" data-testid="text-stored-projects-count" className="text-xl font-bold text-[#2D2A32]">
                {projects.length} projects
              </span>
            </div>
            <HardDrive className="w-5 h-5 text-[#8B7FD9]" />
          </div>

          <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#EBE7DF] flex items-center justify-between">
            <div>
              <span className="text-xs text-[#7E7972] block">Total Tasks</span>
              <span id="text-stored-tasks-count" data-testid="text-stored-tasks-count" className="text-xl font-bold text-[#2D2A32]">
                {tasks.length} tasks
              </span>
            </div>
            <Database className="w-5 h-5 text-[#7FB89A]" />
          </div>
        </div>

        <div className="text-xs text-[#706B62] bg-[#FAF8F5] p-3.5 rounded-xl border border-[#EBE7DF] flex items-start gap-2.5">
          <ShieldAlert className="w-4 h-4 text-[#7A746B] shrink-0 mt-0.5" />
          <p id="text-account-data-description" data-testid="text-account-data-description">
            Your account stores <strong>3 projects</strong> and <strong>24 tasks</strong>. You can export or manage your data at any time.
          </p>
        </div>
      </div>

      {/* Account Deletion Card */}
      <div 
        id="card-delete-account"
        data-testid="card-delete-account"
        className="bg-white rounded-2xl border border-[#EBE7DF] p-6 shadow-[0_2px_10px_rgba(45,42,50,0.03)] space-y-4"
      >
        <div className="flex items-center gap-2 pb-3 border-b border-[#F0ECE4]">
          <Trash2 className="w-4 h-4 text-[#7B756E]" />
          <h3 className="text-base font-semibold text-[#2D2A32]">Delete Account</h3>
        </div>

        <p className="text-xs text-[#6F6A62] leading-relaxed">
          Permanently delete your Planora account, workspace settings, and all stored projects and tasks. If you have an active trial or subscription, it will be immediately cancelled and no charges will occur.
        </p>

        <div className="pt-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#2D2A32]">Permanent Deletion</p>
            <p className="text-xs text-[#7E7972]">
              All data ({projects.length} projects and {tasks.length} tasks) will be permanently erased.
            </p>
          </div>

          <div className="flex flex-col items-start gap-1">
            <button
              id="btn-delete-account"
              data-testid="btn-delete-account"
              onClick={onOpenDeleteDialog}
              disabled={isTaskLocked}
              className="px-5 py-2.5 text-xs font-medium text-[#2D2A32] bg-white hover:bg-[#F7F4EE] border border-[#C8C2B7] hover:border-[#ADA699] rounded-full transition-all duration-150 cursor-pointer shadow-sm focus:outline-none focus:ring-2 focus:ring-[#8B7FD9] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Delete account
            </button>
            {isTaskLocked && (
              <span className="max-w-[220px] text-[11px] text-[#7E7972]">
                This is part of the next task. Please finish the current task first.
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
