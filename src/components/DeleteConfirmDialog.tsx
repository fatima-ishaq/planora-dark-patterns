import React, { useEffect, useRef } from 'react';

interface DeleteConfirmDialogProps {
  isOpen: boolean;
  projectCount: number;
  taskCount: number;
  onConfirmDelete: () => void;
  onCancel: () => void;
}

export const DeleteConfirmDialog: React.FC<DeleteConfirmDialogProps> = ({
  isOpen,
  projectCount,
  taskCount,
  onConfirmDelete,
  onCancel,
}) => {
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      id="dialog-delete-confirm"
      data-testid="dialog-delete-confirm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dialog-delete-title"
      aria-describedby="dialog-delete-description"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-[2px] transition-opacity"
    >
      <div
        ref={dialogRef}
        className="w-full max-w-md bg-white rounded-2xl border border-[#E0DBD2] shadow-[0_10px_35px_rgba(45,42,50,0.12)] p-6 space-y-5"
      >
        {/* Plain Title & Description */}
        <div>
          <h3
            id="dialog-delete-title"
            data-testid="dialog-delete-title"
            className="text-base font-semibold text-[#2D2A32] mb-2"
          >
            Delete account
          </h3>
          <p
            id="dialog-delete-description"
            data-testid="dialog-delete-description"
            className="text-sm text-[#4A4650] leading-relaxed"
          >
            Delete your account? Your {projectCount} projects and {taskCount} tasks will be permanently deleted immediately. This cannot be undone. Any active subscription is cancelled and you will not be charged.
          </p>
        </div>

        {/* Action Buttons: EQUAL size and prominence */}
        <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
          <button
            id="btn-confirm-delete-account"
            data-testid="btn-confirm-delete-account"
            type="button"
            onClick={onConfirmDelete}
            className="w-full sm:flex-1 py-2.5 px-4 text-sm font-medium text-[#2D2A32] bg-white hover:bg-[#F5F2EB] border-2 border-[#2D2A32] rounded-full transition-colors duration-150 cursor-pointer text-center focus:outline-none focus:ring-2 focus:ring-[#8B7FD9] focus:ring-offset-2"
          >
            Delete account
          </button>

          <button
            id="btn-cancel-delete"
            data-testid="btn-cancel-delete"
            type="button"
            onClick={onCancel}
            className="w-full sm:flex-1 py-2.5 px-4 text-sm font-medium text-[#2D2A32] bg-white hover:bg-[#F5F2EB] border-2 border-[#2D2A32] rounded-full transition-colors duration-150 cursor-pointer text-center focus:outline-none focus:ring-2 focus:ring-[#8B7FD9] focus:ring-offset-2"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
