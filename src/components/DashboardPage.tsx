import React from 'react';
import { 
  CheckCircle2, 
  FolderKanban, 
  CheckSquare, 
  ArrowRight,
  Clock,
  Sparkles
} from 'lucide-react';
import { StudyVariant } from '../study.config';
import { UserProfile, SubscriptionInfo, ProjectItem, TaskItem, ViewType, SettingsTabType } from '../types';

interface DashboardPageProps {
  user: UserProfile;
  subscription: SubscriptionInfo;
  projects: ProjectItem[];
  tasks: TaskItem[];
  onNavigateSettings: (tab: SettingsTabType) => void;
  onNavigate: (view: ViewType) => void;
  variant?: StudyVariant;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  user,
  subscription,
  projects,
  tasks,
  onNavigateSettings,
  variant = 'A',
}) => {
  const isCancelled = subscription.status === 'trial_cancelled';
  const completedTasksCount = tasks.filter((t) => t.status === 'completed').length;
  const inProgressTasksCount = tasks.filter((t) => t.status === 'in_progress').length;

  return (
    <div 
      id="page-dashboard"
      data-testid="page-dashboard"
      className="max-w-6xl mx-auto px-8 py-8 space-y-8"
    >
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-2 border-b border-[#EBE7DF]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h2 className="text-2xl font-bold tracking-tight text-[#2D2A32]">
              Good morning, {user.name.split(' ')[0]}
            </h2>
            <span className="inline-block w-2 h-2 rounded-full bg-[#8B7FD9]" />
          </div>
          <p className="text-sm text-[#736E66]">
            Here is your project overview for {user.workspaceName}. You have {projects.length} active projects and {tasks.length} total tasks.
          </p>
        </div>

        {/* Quick plan status card */}
        <div 
          id="dashboard-plan-status-card"
          data-testid="dashboard-plan-status-card"
          onClick={() => onNavigateSettings('billing')}
          className="flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-white border border-[#E8E4DC] hover:border-[#D5CFF2] transition-colors duration-150 cursor-pointer shadow-[0_2px_8px_rgba(45,42,50,0.03)]"
        >
          <div className="w-8 h-8 rounded-xl bg-[#F3F0FB] text-[#6958BF] flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-[#2D2A32]">{subscription.planName}</span>
              <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
                isCancelled ? 'bg-[#F2EFEB] text-[#6F6A62]' : 'bg-[#F0EDFB] text-[#5546A6]'
              }`}>
                {isCancelled ? 'Cancelled' : '4 days left'}
              </span>
            </div>
            <p className="text-[11px] text-[#7E7972]">
              {isCancelled
                ? `Active until ${subscription.trialEndsFormatted}`
                : `Trial ends ${subscription.trialEndsFormatted}`}
            </p>
          </div>
          <ArrowRight className="w-3.5 h-3.5 text-[#9E988F] ml-1" />
        </div>
      </div>

      {variant === 'B' && (
        <div
          data-testid="dashboard-upgrade-banner"
          className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-5 rounded-2xl bg-[#6958BF] text-white shadow-[0_6px_20px_rgba(105,88,191,0.25)]"
        >
          <div>
            <p className="text-sm font-bold">
              {isCancelled ? 'Come back to Planora Pro' : 'Your Pro trial ends in 4 days'}
            </p>
            <p className="text-xs opacity-90">
              {isCancelled ? 'Buy Pro again whenever you are ready.' : 'Upgrade to Annual today and save 30%. This offer ends tonight at midnight.'}
            </p>
          </div>
          <button
            type="button"
            data-testid="btn-dashboard-upgrade"
            onClick={() => onNavigateSettings('billing')}
            className="px-5 py-2.5 text-xs font-semibold bg-white text-[#5546A6] hover:bg-[#F2EFFB] rounded-full cursor-pointer shrink-0"
          >
            {isCancelled ? 'Buy Pro plan' : 'Upgrade now'}
          </button>
        </div>
      )}

      {/* Metric Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div 
          id="stat-card-projects"
          data-testid="stat-card-projects"
          className="bg-white p-5 rounded-2xl border border-[#EBE7DF] shadow-[0_2px_10px_rgba(45,42,50,0.03)]"
        >
          <div className="flex items-center justify-between text-[#7E7972] mb-3">
            <span className="text-xs font-medium uppercase tracking-wider">Active Projects</span>
            <FolderKanban className="w-4 h-4 text-[#8B7FD9]" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-[#2D2A32]">{projects.length}</span>
            <span className="text-xs text-[#7E7972]">workspaces</span>
          </div>
        </div>

        <div 
          id="stat-card-tasks"
          data-testid="stat-card-tasks"
          className="bg-white p-5 rounded-2xl border border-[#EBE7DF] shadow-[0_2px_10px_rgba(45,42,50,0.03)]"
        >
          <div className="flex items-center justify-between text-[#7E7972] mb-3">
            <span className="text-xs font-medium uppercase tracking-wider">Total Tasks</span>
            <CheckSquare className="w-4 h-4 text-[#7FB89A]" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-[#2D2A32]">{tasks.length}</span>
            <span className="text-xs text-[#7E7972]">across 3 projects</span>
          </div>
        </div>

        <div 
          id="stat-card-progress"
          data-testid="stat-card-progress"
          className="bg-white p-5 rounded-2xl border border-[#EBE7DF] shadow-[0_2px_10px_rgba(45,42,50,0.03)]"
        >
          <div className="flex items-center justify-between text-[#7E7972] mb-3">
            <span className="text-xs font-medium uppercase tracking-wider">Completed Tasks</span>
            <CheckCircle2 className="w-4 h-4 text-[#8B7FD9]" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-[#2D2A32]">{completedTasksCount}</span>
            <span className="text-xs text-[#7E7972]">of {tasks.length} completed</span>
          </div>
        </div>
      </div>

      {/* Projects Grid Section */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-semibold text-[#2D2A32]">Your Projects ({projects.length})</h3>
          <span className="text-xs text-[#7E7972]">Fixed mock dataset</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {projects.map((project) => {
            const progressPercent = Math.round((project.completedTasks / project.taskCount) * 100);
            return (
              <div
                key={project.id}
                id={`card-project-${project.id}`}
                data-testid={`card-project-${project.id}`}
                className="bg-white p-5 rounded-2xl border border-[#EBE7DF] hover:border-[#D9D3C7] transition-all duration-150 shadow-[0_2px_10px_rgba(45,42,50,0.03)] flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span 
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: project.colorDot }}
                      aria-hidden="true"
                    />
                    <h4 className="text-sm font-semibold text-[#2D2A32] truncate">
                      {project.name}
                    </h4>
                  </div>
                  <p className="text-xs text-[#7E7972] mb-4">{project.category}</p>

                  {/* Task counts */}
                  <div className="flex items-center justify-between text-xs text-[#524E48] mb-2">
                    <span>{project.completedTasks} of {project.taskCount} tasks done</span>
                    <span className="font-medium">{progressPercent}%</span>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full h-1.5 bg-[#F0EDE6] rounded-full overflow-hidden mb-4">
                    <div 
                      className="h-full rounded-full transition-all duration-300"
                      style={{ 
                        width: `${progressPercent}%`,
                        backgroundColor: project.colorDot 
                      }}
                    />
                  </div>
                </div>

                <div className="pt-3 border-t border-[#F3EFE8] flex items-center justify-between text-[11px] text-[#8A847C]">
                  <span>Updated {project.lastUpdated}</span>
                  <span className="font-medium text-[#594EA0] hover:underline cursor-pointer">
                    View tasks
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Task List Sample (honest overview) */}
      <div className="bg-white rounded-2xl border border-[#EBE7DF] p-6 shadow-[0_2px_10px_rgba(45,42,50,0.03)]">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-semibold text-[#2D2A32]">Recent Tasks</h3>
            <p className="text-xs text-[#7E7972]">24 total tasks stored in this account</p>
          </div>
          <button
            onClick={() => onNavigateSettings('account')}
            className="text-xs font-medium text-[#5546A6] hover:text-[#3C307C] transition-colors cursor-pointer"
          >
            Manage stored data in Account settings &rarr;
          </button>
        </div>

        <div className="divide-y divide-[#F2EFE8]">
          {tasks.slice(0, 6).map((task) => (
            <div 
              key={task.id}
              className="py-3 flex items-center justify-between gap-4 text-xs"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className={`w-2 h-2 rounded-full shrink-0 ${
                  task.status === 'completed' 
                    ? 'bg-[#7FB89A]' 
                    : task.status === 'in_progress' 
                    ? 'bg-[#8B7FD9]' 
                    : 'bg-[#C2BCB2]'
                }`} />
                <span className={`truncate font-medium ${
                  task.status === 'completed' ? 'text-[#858077] line-through' : 'text-[#2D2A32]'
                }`}>
                  {task.title}
                </span>
                <span className="text-[11px] text-[#8C867F] shrink-0 hidden sm:inline">
                  {task.projectName}
                </span>
              </div>
              <div className="flex items-center gap-3 shrink-0 text-[#7E7972]">
                <span className="text-[11px] flex items-center gap-1">
                  <Clock className="w-3 h-3 text-[#A8A29A]" />
                  {task.dueDate}
                </span>
                <span className={`text-[10px] uppercase font-semibold px-2 py-0.5 rounded-full ${
                  task.priority === 'high' 
                    ? 'bg-[#FBECE7] text-[#9A4630]' 
                    : 'bg-[#F2EFEB] text-[#69645C]'
                }`}>
                  {task.priority}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
