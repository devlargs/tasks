import { useLayoutEffect, useRef, useState } from "react";

interface AddTaskDialogProps {
  // Says which day the task lands on, so a task isn't added to the wrong one
  dayLabel: string;
  // Prompt for the first task of an empty day
  firstOfDay: boolean;
  onAdd: (text: string) => void;
  onCancel: () => void;
}

// A backdrop press sooner than this after opening is the second press of the
// double click that opened the dialog
const OPENING_CLICK_MS = 350;

// The task composer, opened from the floating + button. Built on <dialog> with
// showModal(), like ConfirmDialog: the browser traps focus, makes the page
// behind inert and closes it on Escape. The field takes the caret at once, so
// opening it and typing is one motion.
export default function AddTaskDialog({
  dayLabel,
  firstOfDay,
  onAdd,
  onCancel,
}: AddTaskDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const openedAt = useRef(0);
  const [draft, setDraft] = useState("");
  const text = draft.replace(/\s+/g, " ").trim();

  // A layout effect so the cleanup closes the dialog while it's still in the
  // document (see ConfirmDialog)
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    openedAt.current = Date.now();
    inputRef.current?.focus();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="todo-confirm todo-add"
      aria-labelledby="todo-add-title"
      onCancel={(e) => {
        e.preventDefault();
        onCancel();
      }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && Date.now() - openedAt.current >= OPENING_CLICK_MS) {
          onCancel();
        }
      }}
    >
      <form
        className="todo-confirm-panel"
        onSubmit={(e) => {
          e.preventDefault();
          if (text) onAdd(text);
        }}
      >
        <h2 id="todo-add-title" className="todo-confirm-title">
          New task
        </h2>
        <p className="todo-add-day">{dayLabel}</p>
        <input
          ref={inputRef}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={firstOfDay ? "What needs doing today?" : "Add a task"}
          aria-label="Task"
          enterKeyHint="done"
          maxLength={500}
          className="todo-add-input"
        />
        <div className="todo-confirm-actions">
          <button type="button" className="todo-confirm-cancel" onClick={onCancel}>
            Cancel
          </button>
          <button type="submit" className="todo-confirm-ok" disabled={!text}>
            Add task
          </button>
        </div>
      </form>
    </dialog>
  );
}
