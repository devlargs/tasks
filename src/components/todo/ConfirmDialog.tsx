import { useLayoutEffect, useRef, type ReactNode } from "react";

interface ConfirmDialogProps {
  title: string;
  children: ReactNode;
  confirmLabel: string;
  // Red confirm button, and Cancel takes the first focus, so an Enter pressed
  // out of habit doesn't destroy anything
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

// A backdrop press sooner than this after opening is the second press of the
// double click that opened the dialog, landing again where the checkbox was
const OPENING_CLICK_MS = 350;

// A modal yes/no. Built on <dialog> opened with showModal(): the browser traps
// focus inside it, makes the page behind it inert and closes it on Escape —
// and unlike window.confirm() it doesn't freeze the page or look like an error.
export default function ConfirmDialog({
  title,
  children,
  confirmLabel,
  destructive = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);
  const openedAt = useRef(0);

  // A layout effect so the cleanup closes the dialog while it's still in the
  // document. A passive cleanup runs after React has already removed it, which
  // leaves each browser to unblock the page behind a modal that was never
  // closed.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    openedAt.current = Date.now();
    (destructive ? cancelRef : confirmRef).current?.focus();
    return () => dialog.close();
  }, [destructive]);

  return (
    <dialog
      ref={dialogRef}
      className="todo-confirm"
      aria-labelledby="todo-confirm-title"
      // Escape fires "cancel"; the parent unmounts the dialog instead of the
      // browser closing it under React
      onCancel={(e) => {
        e.preventDefault();
        onCancel();
      }}
      // The <dialog> has no padding, so a press that lands on it rather than
      // on the panel inside was on the backdrop. Not one right after opening,
      // though: that's the second press of the double click that opened it.
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && Date.now() - openedAt.current >= OPENING_CLICK_MS) {
          onCancel();
        }
      }}
    >
      <div className="todo-confirm-panel">
        <h2 id="todo-confirm-title" className="todo-confirm-title">
          {title}
        </h2>
        <div className="todo-confirm-body">{children}</div>
        <div className="todo-confirm-actions">
          <button ref={cancelRef} type="button" className="todo-confirm-cancel" onClick={onCancel}>
            Cancel
          </button>
          <button
            ref={confirmRef}
            type="button"
            className={`todo-confirm-ok ${destructive ? "todo-confirm-ok-danger" : ""}`}
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}
