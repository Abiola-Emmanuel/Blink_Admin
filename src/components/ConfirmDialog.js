"use client";

import { useRef } from "react";
import { Pressable } from "./animations";
import Dialog, { dialogButton } from "./Dialog";

// Asks "are you sure?". Show it only while asking, and remove it after the
// answer: it confirms only once. While `busy` it can't be closed; while
// `blocked` it can't be confirmed.
export default function ConfirmDialog({
  title,
  confirmLabel,
  busy,
  blocked = false,
  danger = false,
  onConfirm,
  onCancel,
  children,
}) {
  const cancelButton = useRef(null);
  const confirmed = useRef(false);

  function handleSubmit(event) {
    event.preventDefault();
    // `busy` arrives a moment too late to stop a very fast second press.
    if (confirmed.current) return;
    confirmed.current = true;
    onConfirm();
  }

  // The focus starts on Cancel, so a stray Enter changes nothing.
  return (
    <Dialog title={title} busy={busy} focus={cancelButton} onClose={onCancel}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {children}
        <div className="flex flex-wrap justify-end gap-2">
          <Pressable>
            <button
              ref={cancelButton}
              type="button"
              onClick={() => !busy && onCancel()}
              aria-disabled={busy}
              className={`${dialogButton} border border-field`}
            >
              Cancel
            </button>
          </Pressable>
          <Pressable>
            <button
              type="submit"
              disabled={blocked}
              aria-disabled={busy}
              className={`${dialogButton} text-surface disabled:cursor-not-allowed disabled:opacity-50 ${danger ? "bg-danger" : "bg-primary"}`}
            >
              {busy ? "Please wait..." : confirmLabel}
            </button>
          </Pressable>
        </div>
      </form>
    </Dialog>
  );
}
