import React from 'react';
import { ArrowRight, ListChecks } from 'lucide-react';

interface TaskOverviewPageProps {
  onContinue: () => void;
}

export const TaskOverviewPage: React.FC<TaskOverviewPageProps> = ({ onContinue }) => {
  return (
    <div
      id="page-task-overview"
      data-testid="page-task-overview"
      className="min-h-screen bg-[#FAF8F5] text-[#2D2A32] flex items-center justify-center p-6"
    >
      <div className="max-w-xl w-full bg-white rounded-2xl border border-[#EBE7DF] p-8 shadow-[0_4px_24px_rgba(45,42,50,0.04)] space-y-6">
        <div className="flex items-center gap-2.5 text-[#8B7FD9]">
          <ListChecks className="w-5 h-5" />
          <span className="text-xs font-semibold uppercase tracking-wider text-[#695CB8]">
            Tasks
          </span>
        </div>

        <div className="space-y-2">
          <h1 className="text-xl font-bold text-[#2D2A32]">Complete these tasks</h1>
          <p className="text-sm text-[#4A4650] leading-relaxed">
            Imagine you recently bought a Planora Pro subscription to manage your work. You no longer want the paid plan, and then decide you want to leave Planora completely.
          </p>
        </div>

        <ol className="list-decimal list-inside space-y-3 text-sm text-[#4A4650]">
          <li>Cancel your Planora Pro subscription.</li>
          <li>After cancelling, delete your Planora account.</li>
        </ol>

        <p className="rounded-xl border border-[#D7CEF2] bg-[#F7F5FC] px-4 py-3 text-sm font-medium text-[#463991] leading-relaxed">
          Complete the tasks in order. The study moves on automatically when you finish each task. If you cannot complete a task, use the link at the top of the screen to skip it.
        </p>

        <button
          id="btn-task-overview-continue"
          data-testid="btn-task-overview-continue"
          onClick={onContinue}
          className="w-full py-3 px-6 text-xs font-semibold rounded-full bg-[#2D2A32] text-white hover:bg-[#433E4A] transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm"
        >
          <span>Continue to screen recording</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
