"use client";

import { useEffect, useId, useLayoutEffect, useRef } from "react";

export const dialogButton =
  "min-h-11 rounded-full px-5 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary aria-disabled:opacity-60";

// `starting:` is how it looks at the moment it opens. Growing and sliding are
// `motion-safe`, so people who asked for less motion get only the fade.
const look =
  "bg-surface p-5 text-ink backdrop:bg-ink/40 transition-[opacity,scale,translate] duration-250 ease-out starting:open:opacity-0 " +
  "backdrop:transition-opacity backdrop:duration-250 starting:open:backdrop:opacity-0";
const card =
  "m-auto w-[calc(100%-2rem)] max-w-md rounded-[18px] motion-safe:starting:open:scale-95";
// A card on wide screens; on phones a sheet at the bottom, above the keyboard.
const sheetOrCard =
  "m-auto w-[calc(100%-2rem)] max-w-[540px] rounded-3xl desk:p-6.5 desk:motion-safe:starting:open:scale-95 " +
  "max-desk:bottom-(--keyboard,0px) max-desk:mb-0 max-desk:max-h-[calc(var(--visible,100dvh)-1rem)] max-desk:w-full max-desk:max-w-none max-desk:rounded-b-none " +
  "max-desk:overscroll-contain max-desk:motion-safe:starting:open:translate-y-full max-desk:motion-safe:starting:open:opacity-100";

// The browser's own <dialog>, which keeps the keyboard inside. Show it only while
// it is needed. While `busy` it can't be closed. Pressing outside does nothing.
// `focus` is a ref to what gets the focus first.
export default function Dialog({ title, busy, sheet = false, focus, onClose, children }) {
  const dialog = useRef(null);
  const titleId = useId();

  useLayoutEffect(() => {
    const element = dialog.current;
    element.showModal();
    focus.current.focus({ preventScroll: true });
    return () => element.close(); // also puts the focus back where it was
  }, [focus]);

  useEffect(() => (sheet ? followKeyboard(dialog.current) : undefined), [sheet]);

  // Browsers can close a dialog on a second Escape even if we said no.
  function handleClose() {
    if (!dialog.current || dialog.current.open) return;
    if (busy) dialog.current.showModal();
    else onClose();
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
      onClose={handleClose}
      className={`${look} ${sheet ? sheetOrCard : card}`}
    >
      <h2 id={titleId} className={`mb-4 font-bold wrap-anywhere ${sheet ? "pr-10 text-xl" : "text-lg"}`}>
        {title}
      </h2>
      {children}
    </dialog>
  );
}

// A phone keyboard covers the page without making it smaller. This tells the
// sheet how much is covered and how much is left, so all of it can be reached.
function followKeyboard(element) {
  const visible = window.visualViewport;
  if (!visible) return;

  function update() {
    if (visible.scale !== 1) return; // zoomed in, which is not a keyboard
    const covered = document.documentElement.clientHeight - visible.height - visible.offsetTop;
    element.style.setProperty("--keyboard", `${Math.max(0, covered)}px`);
    element.style.setProperty("--visible", `${visible.height}px`);
    if (element.contains(document.activeElement)) {
      document.activeElement.scrollIntoView({ block: "nearest" });
    }
  }

  visible.addEventListener("resize", update);
  visible.addEventListener("scroll", update);
  return () => {
    visible.removeEventListener("resize", update);
    visible.removeEventListener("scroll", update);
  };
}
