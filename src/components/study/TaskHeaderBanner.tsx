import React from 'react';
import { Target, CheckCircle } from 'lucide-react';

interface TaskHeaderBannerProps {
  taskNumber: 1 | 2;
  onDone: () => void;
  isTaskCompleteInApp: boolean;
}

export const TaskHeaderBanner: React.FC<TaskHeaderBannerProps> = ({
  taskNumber,
  onDone,
  isTaskCompleteInApp,
}) => {
  const taskPrompt =
    taskNumber === 1
      ? 'Your task: you no longer want your free trial. Cancel your subscription.'
      : 'Your task: you no longer want your account. Delete it.';

  return (
    <div 
      id="task-header-banner"
      data-testid="task-header-banner"
      className="bg-[#2D2A32] text-white px-6 py-2.5 flex items-center justify-between text-xs z-40 sticky top-0 shadow-md select-none"
    >
      <div className="flex items-center gap-3">
        <span className="bg-[#8B7FD9] text-white font-bold px-2 py-0.5 rounded-full text-[10px] tracking-wide">
          TASK {taskNumber} OF 2
        </span>
        <div className="flex items-center gap-1.5 font-medium text-[#FAF8F5]">
          <Target className="w-3.5 h-3.5 text-[#A69BEE]" />
          <span>{taskPrompt}</span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {isTaskCompleteInApp && (
          <span className="hidden sm:flex items-center gap-1 text-[11px] text-[#A7F3D0] font-medium">
            <CheckCircle className="w-3.5 h-3.5 text-[#34D399]" />
            <span>Action completed in app</span>
          </span>
        )}

        <button
          id="btn-task-done"
          data-testid="btn-task-done"
          onClick={onDone}
          className="bg-white hover:bg-[#F2EFFB] text-[#2D2A32] font-semibold px-4 py-1.5 rounded-full transition-colors duration-150 cursor-pointer shadow-sm text-xs flex items-center gap-1.5"
        >
          <span>I'm done</span>
        </button>
      </div>
    </div>
  );
};
