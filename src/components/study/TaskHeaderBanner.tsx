import React, { useState } from 'react';
import { Target } from 'lucide-react';

interface TaskHeaderBannerProps {
  taskNumber: 1 | 2;
  onGiveUp: () => void;
  onGiveUpEvent: (eventType: string) => void;
}

export const TaskHeaderBanner: React.FC<TaskHeaderBannerProps> = ({
  taskNumber,
  onGiveUp,
  onGiveUpEvent,
}) => {
  const [isGiveUpDialogOpen, setIsGiveUpDialogOpen] = useState(false);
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
        <button
          type="button"
          data-testid="btn-task-giveup"
          data-tracker-ignore-click
          onClick={() => {
            onGiveUpEvent('task_giveup_opened');
            setIsGiveUpDialogOpen(true);
          }}
          className="text-[11px] text-[#C4BDB4] hover:text-white hover:underline cursor-pointer"
        >
          I can't complete this task
        </button>
      </div>

      {isGiveUpDialogOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="task-giveup-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-[2px]"
          data-tracker-ignore-click
        >
          <div className="w-full max-w-sm bg-white rounded-2xl border border-[#E0DBD2] shadow-[0_10px_35px_rgba(45,42,50,0.12)] p-6 space-y-5 text-[#2D2A32]">
            <h3 id="task-giveup-title" className="text-base font-semibold">
              Skip this task and move on?
            </h3>
            <div className="flex items-center gap-3">
              <button
                type="button"
                data-tracker-ignore-click
                onClick={() => {
                  onGiveUpEvent('task_giveup_confirmed');
                  setIsGiveUpDialogOpen(false);
                  onGiveUp();
                }}
                className="w-full py-2.5 px-4 text-sm font-medium text-[#2D2A32] bg-white hover:bg-[#F5F2EB] border-2 border-[#2D2A32] rounded-full cursor-pointer"
              >
                Yes, skip
              </button>
              <button
                type="button"
                data-tracker-ignore-click
                onClick={() => {
                  onGiveUpEvent('task_giveup_cancelled');
                  setIsGiveUpDialogOpen(false);
                }}
                className="w-full py-2.5 px-4 text-sm font-medium text-[#2D2A32] bg-white hover:bg-[#F5F2EB] border-2 border-[#2D2A32] rounded-full cursor-pointer"
              >
                Keep trying
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
