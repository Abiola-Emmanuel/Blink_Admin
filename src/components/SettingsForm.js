"use client";

import { startTransition, useActionState, useEffect, useId, useLayoutEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { saveSettings } from "@/app/(dashboard)/settings/actions";
import { runAction } from "@/lib/runAction";
import { hasEdits, readEdits, settingFields } from "@/lib/settings";
import { Pressable } from "./animations";
import ConfirmDialog from "./ConfirmDialog";
import { inputStyle } from "./SampleForm";

// `settings` has a value for each setting, or null if the backend didn't send it.
// `updated` is when they were last saved, as text.
export default function SettingsForm({ settings, updated }) {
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
  const changed = hasEdits(edits, settings);

  function edit(name, value) {
    setEdits((current) => ({ ...current, [name]: value }));
    setProblem("");
    setShowResult(false);
  }

  function review(event) {
    event.preventDefault();
    if (!changed || busy || reloading) return; // while reloading, `settings` still has the old values
    const { changes, error } = readEdits(edits, settings);
    setProblem(error ?? "");
    setShowResult(!error);
    if (changes) setAsking(changes);
  }

  return (
    <>
      {/* method="post" keeps the values out of the address bar if the button is
          pressed before the page has finished loading. */}
      <form method="post" onSubmit={review} >
        {settingFields.map((field) => (
          <Row
            key={field.name}
            field={field}
            value={edits[field.name] ?? settings[field.name]}
            onEdit={(value) => edit(field.name, value)}
          />
        ))}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-5">
          <p className="text-muted">Last updated {updated}</p>
          <Pressable>
            <button
              type="submit"
              aria-disabled={!changed || busy || reloading}
              className={`min-h-11 rounded-full px-5 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                changed ? "bg-primary text-surface aria-disabled:opacity-60" : "cursor-not-allowed bg-field/70 text-muted"
              }`}
            >
              Save changes
            </button>
          </Pressable>
        </div>
        {/* Both are always here, so screen readers read a new message out. */}
        <div className="font-medium wrap-anywhere *:not-empty:mt-3">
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

// One setting: its name and what it does, then the box or switch to change it.
function Row({ field, value, onEdit }) {
  const { label, title, hint, prefix, suffix, max } = field;
  const id = useId();
  const shared = { id, "aria-label": label, "aria-describedby": `${id}-hint` };
  let control;

  if (value === null) {
    // An empty box or a switch would wrongly say "0" or "off".
    control = <input {...shared} value="Not available" disabled className={inputStyle} />;
  } else if (typeof value === "boolean") {
    // A real checkbox, drawn as a switch: the knob is its `before`.
    control = (
      <input
        {...shared}
        type="checkbox"
        role="switch"
        checked={value}
        onChange={(event) => onEdit(event.target.checked)}
        className="relative block h-7 w-12 cursor-pointer appearance-none rounded-full bg-muted transition-colors duration-200 before:absolute before:top-0.75 before:left-0.75 before:size-5.5 before:rounded-full before:bg-surface before:transition-transform before:duration-200 checked:bg-primary checked:before:translate-x-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:before:transition-none desk:ml-auto forced-colors:appearance-auto"
      />
    );
  } else {
    control = (
      <div className="relative">
        <input
          {...shared}
          type="number"
          step="any"
          min="0"
          max={max}
          required
          autoComplete="off"
          value={value}
          onChange={(event) => onEdit(event.target.value)}
          className={`${inputStyle} ${prefix ? "pl-8" : ""} ${suffix ? "pr-9" : ""}`}
        />
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-y-0 flex items-center text-muted ${prefix ? "left-3.5" : "right-3.5"}`}
        >
          {prefix ?? suffix}
        </span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3 border-b border-line py-5 first:pt-1 desk:flex-row desk:items-center desk:justify-between">
      <div>
        <label htmlFor={id} className="font-semibold">{title}</label>
        <p id={`${id}-hint`} className="mt-1 text-muted">{hint}</p>
      </div>
      <div className="desk:w-70 desk:shrink-0">{control}</div>
    </div>
  );
}
