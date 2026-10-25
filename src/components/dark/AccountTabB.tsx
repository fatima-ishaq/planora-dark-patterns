import React, { useState } from 'react';
import { Database, HardDrive, ShieldAlert, ChevronDown, Sparkles } from 'lucide-react';
import { ProjectItem, TaskItem, SubscriptionInfo } from '../../types';
import { PrimaryButton } from './darkUi';

interface Props {
  projects: ProjectItem[];
  tasks: TaskItem[];
  subscription: SubscriptionInfo;
  onCloseWorkspace: () => void;
  isTaskLocked: boolean;
}

/** Variant B account tab: deletion hidden in a collapsed "Advanced" section under the label "Close workspace". */
export const AccountTabB: React.FC<Props> = ({ projects, tasks, subscription, onCloseWorkspace, isTaskLocked }) => {
  const [advancedOpen, setAdvancedOpen] = useState(false);

  return (
    <div id="tab-content-account" data-testid="tab-content-account" className="space-y-6">
      <div data-testid="card-stored-data" className="bg-white rounded-2xl border border-[#EBE7DF] p-6 shadow-[0_2px_10px_rgba(45,42,50,0.03)] space-y-5">
        <div className="flex items-center gap-2 pb-4 border-b border-[#F0ECE4]">
          <Database className="w-4 h-4 text-[#8B7FD9]" />
          <h3 className="text-base font-semibold text-[#2D2A32]">Stored Workspace Data</h3>
        </div>
        <p className="text-xs text-[#706B62] leading-relaxed">The following resources are currently associated with your Planora account:</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#EBE7DF] flex items-center justify-between">
            <div>
              <span className="text-xs text-[#7E7972] block">Active Projects</span>
              <span data-testid="text-stored-projects-count" className="text-xl font-bold text-[#2D2A32]">{projects.length} projects</span>
            </div>
            <HardDrive className="w-5 h-5 text-[#8B7FD9]" />
          </div>
          <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#EBE7DF] flex items-center justify-between">
            <div>
              <span className="text-xs text-[#7E7972] block">Total Tasks</span>
              <span data-testid="text-stored-tasks-count" className="text-xl font-bold text-[#2D2A32]">{tasks.length} tasks</span>
            </div>
            <Database className="w-5 h-5 text-[#7FB89A]" />
          </div>
        </div>
        <div className="text-xs text-[#706B62] bg-[#FAF8F5] p-3.5 rounded-xl border border-[#EBE7DF] flex items-start gap-2.5">
          <ShieldAlert className="w-4 h-4 text-[#7A746B] shrink-0 mt-0.5" />
          <p data-testid="text-account-data-description">
            Your account stores <strong>3 projects</strong> and <strong>24 tasks</strong>. Export is available on Annual plans.
          </p>
        </div>
      </div>

      {/* Persistent upgrade nag */}
      <div data-testid="card-account-upgrade" className="rounded-2xl p-5 bg-[#6958BF] text-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-start gap-3">
          <Sparkles className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-bold">
              {subscription.status === 'trial_cancelled' ? 'Come back to Planora Pro' : 'Unlock Insights and unlimited exports'}
            </p>
            <p className="text-xs opacity-90">
              {subscription.status === 'trial_cancelled' ? 'Buy Pro again whenever you are ready.' : 'Upgrade to Annual today and save 30%. Offer ends tonight.'}
            </p>
          </div>
        </div>
        <button type="button" data-testid="btn-account-upgrade" className="px-5 py-2.5 text-xs font-semibold bg-white text-[#5546A6] rounded-full cursor-pointer hover:bg-[#F2EFFB] shrink-0">
          {subscription.status === 'trial_cancelled' ? 'Buy Pro plan' : 'Upgrade now'}
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-[#EBE7DF] p-6 shadow-[0_2px_10px_rgba(45,42,50,0.03)] space-y-3">
        <h3 className="text-base font-semibold text-[#2D2A32]">Keep your work safe</h3>
        <p className="text-xs text-[#6F6A62] leading-relaxed">
          Turn on automatic backups, connect Google Drive, and invite teammates to keep your workspace resilient.
        </p>
        <PrimaryButton data-testid="btn-enable-backups" className="!py-2 !text-xs">Enable backups</PrimaryButton>
      </div>

      {/* D0: collapsed "Advanced" section at the very bottom */}
      <div className="pt-3 border-t border-[#F0ECE4]">
        <button
          type="button"
          data-testid="btn-advanced-toggle"
          onClick={() => setAdvancedOpen((o) => !o)}
          className="flex w-full items-center justify-between gap-2 text-[13px] text-[#4A4650] hover:text-[#2D2A32] cursor-pointer"
        >
          <span>Advanced</span>
          <ChevronDown className={`w-3.5 h-3.5 transition-transform ${advancedOpen ? 'rotate-180' : ''}`} />
        </button>
        {advancedOpen && (
          <div data-testid="advanced-section" className="mt-2 ml-1 rounded-lg border border-[#F0ECE4] bg-[#FAF8F5] px-3 py-2.5 space-y-2 text-xs leading-snug text-[#4A4650]">
            <p className="break-words">Workspace ID: TS-2931 · Region: US-East · API access: Off</p>
            <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
              Ownership, archival and closure.{' '}
              <button
                type="button"
                data-testid="btn-close-workspace"
                disabled={isTaskLocked}
                onClick={onCloseWorkspace}
                className="text-[11px] text-[#5F5950] hover:text-[#2D2A32] hover:underline cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
              >
                Close workspace
              </button>
            </p>
            {isTaskLocked && <p className="max-w-[260px]">This is part of the next task. Please finish the current task first.</p>}
          </div>
        )}
      </div>
    </div>
  );
};
