"use client";

import { useLayoutEffect, useRef } from "react";
import { Pressable } from "./animations";

const button =
  "min-h-11 rounded-full px-5 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary aria-disabled:opacity-60";

// Asks "are you sure?" in the browser's own <dialog>, which keeps the keyboard
// inside. Show it only while asking, and remove it after the answer: it confirms
// only once. While `busy` it can't be closed; while `blocked` it can't be confirmed.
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
  const dialog = useRef(null);
  const cancelButton = useRef(null);
  const confirmed = useRef(false);

  useLayoutEffect(() => {
    const element = dialog.current;
    element.showModal();
    cancelButton.current.focus(); // so a stray Enter changes nothing
    return () => element.close(); // also puts the focus back where it was
  }, []);

  const cancel = () => {
    if (!busy) onCancel();
  };

  // Browsers can close a dialog on a second Escape even if we said no.
  function handleClose() {
    if (!dialog.current || dialog.current.open) return;
    if (busy) dialog.current.showModal();
    else onCancel();
  }

  function handleSubmit(event) {
    event.preventDefault();
    // `busy` arrives a moment too late to stop a very fast second press.
    if (confirmed.current) return;
    confirmed.current = true;
    onConfirm();
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby="confirm-title"
      onCancel={(event) => {
        event.preventDefault();
        cancel();
      }}
      onClose={handleClose}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-[18px] bg-surface p-5 text-ink backdrop:bg-ink/40"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <h2 id="confirm-title" className="text-lg font-bold wrap-anywhere">{title}</h2>
        {children}
        <div className="flex flex-wrap justify-end gap-2">
          <Pressable>
            <button
              ref={cancelButton}
              type="button"
              onClick={cancel}
              aria-disabled={busy}
              className={`${button} border border-field`}
            >
              Cancel
            </button>
          </Pressable>
          <Pressable>
            <button
              type="submit"
              disabled={blocked}
              aria-disabled={busy}
              className={`${button} text-surface disabled:cursor-not-allowed disabled:opacity-50 ${danger ? "bg-danger" : "bg-primary"}`}
            >
              {busy ? "Please wait..." : confirmLabel}
            </button>
          </Pressable>
        </div>
      </form>
    </dialog>
  );
}
