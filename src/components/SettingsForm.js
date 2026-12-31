"use client";

import { startTransition, useActionState, useEffect, useLayoutEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { saveSettings } from "@/app/(dashboard)/settings/actions";
import { runAction } from "@/lib/runAction";
import { readEdits, settingFields } from "@/lib/settings";
import { Pressable } from "./animations";
import ConfirmDialog from "./ConfirmDialog";
import { inputStyle } from "./SampleForm";

// `settings` has a value for each setting, or null if the backend didn't send it.
export default function SettingsForm({ settings }) {
  const router = useRouter();
  const [edits, setEdits] = useState({}); // only what the admin has touched
  const [problem, setProblem] = useState("");
  const [showResult, setShowResult] = useState(true);
  const [asking, setAsking] = useState(null); // the changes, while the dialog is open

  const [reloading, startReload] = useTransition();

  // `result` is what the last save gave back; `pending` is true while waiting.
  const [result, submit, pending] = useActionState(async (previous, changes) => {
    const answer = await runAction(saveSettings, changes);
    if (!answer.leaving) setAsking(null);
    return answer;
  }, {});

  // Load the settings again, also after an error: they may have been saved.
  // After a save, the typed values make way together with the new ones arriving.
  useEffect(() => {
    if (!result.success && (!result.error || result.offline)) return;
    startReload(() => {
      if (result.success) setEdits({});
      router.refresh();
    });
  }, [result, router]);

  // Next.js keeps recent pages in memory. Don't come back to an open question.
  useLayoutEffect(() => () => setAsking(null), []);

  const busy = pending || Boolean(result.leaving);

  function edit(name, value) {
    setEdits((current) => ({ ...current, [name]: value }));
    setProblem("");
    setShowResult(false);
  }

  function review(event) {
    event.preventDefault();
    if (busy || reloading) return; // while reloading, `settings` still has the old values
    const { changes, error } = readEdits(edits, settings);
    setProblem(error ?? "");
    setShowResult(!error);
    if (changes) setAsking(changes);
  }

  return (
    <>
      {/* method="post" keeps the values out of the address bar if the button is
          pressed before the page has finished loading. */}
      <form method="post" onSubmit={review} className="flex max-w-md flex-col gap-4">
        {settingFields.map(({ name, label, max }) => {
          const value = edits[name] ?? settings[name];

          // An empty box or checkbox would wrongly say "0" or "off".
          if (settings[name] === null) {
            return (
              <label key={name} className="flex flex-col gap-1.5 font-semibold">
                {label}
                <input value="Not available" disabled className={inputStyle} />
              </label>
            );
          }
          if (typeof value === "boolean") {
            return (
              <label key={name} className="flex min-h-11 items-center gap-3 font-semibold">
                <input
                  type="checkbox"
                  checked={value}
                  onChange={(event) => edit(name, event.target.checked)}
                  className="size-5 accent-primary"
                />
                {label}
              </label>
            );
          }
          return (
            <label key={name} className="flex flex-col gap-1.5 font-semibold">
              {label}
              <input
                type="number"
                step="any"
                min="0"
                max={max}
                required
                autoComplete="off"
                value={value}
                onChange={(event) => edit(name, event.target.value)}
                className={inputStyle}
              />
            </label>
          );
        })}
        <Pressable className="self-start">
          <button
            type="submit"
            aria-disabled={busy || reloading}
            className="min-h-11 rounded-full bg-primary px-5 font-semibold text-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary aria-disabled:opacity-60"
          >
            Save changes
          </button>
        </Pressable>
        {/* Both are always here, so screen readers read a new message out. */}
        <div className="font-medium wrap-anywhere">
          <p role="status" className="text-success">
            {!busy && showResult && result.success && "Settings saved."}
          </p>
          <p role="alert" className="text-danger">
            {problem || (!busy && showResult && result.error)}
          </p>
        </div>
      </form>
      {/* Not inside the form: the dialog has its own. */}
      {asking && (
        <ConfirmDialog
          title="Save these changes?"
          confirmLabel="Save"
          busy={busy}
          danger={asking.maintenanceMode === true}
          onConfirm={() => startTransition(() => submit(asking))}
          onCancel={() => setAsking(null)}
        >
          <ul className="flex flex-col gap-2">
            {settingFields
              .filter(({ name }) => name in asking)
              .map(({ name, label, show }) => (
                <li key={name} className="wrap-anywhere">
                  <span className="text-muted">{label}:</span> {show(settings[name])}{" "}
                  <span aria-hidden="true">→</span>
                  <span className="sr-only">changes to</span>{" "}
                  <strong className="font-semibold">{show(asking[name])}</strong>
                </li>
              ))}
          </ul>
          {/* `asking` holds only changes, so true means it is being turned on. */}
          {asking.maintenanceMode === true && (
            <p className="font-semibold text-danger">
              Turning on maintenance mode may stop people from using Blink until you turn it off.
            </p>
          )}
        </ConfirmDialog>
      )}
    </>
  );
}
