"use client";

import { useState } from "react";
import { Pressable } from "./animations";

export const inputStyle =
  "min-h-11 w-full rounded-xl border border-field px-3.5 font-normal disabled:cursor-not-allowed disabled:bg-subtle max-desk:text-base";

// A form that looks real but sends nothing yet. With a `disabledReason`, nothing
// in it can be changed or pressed, and the reason shows below the button.
export default function SampleForm({ fields, submitLabel, disabledReason }) {
  const disabled = Boolean(disabledReason);
  const [sent, setSent] = useState(false);

  function handleSubmit(event) {
    event.preventDefault(); // stay on the page and send nothing
    setSent(true);
  }

  return (
    // method="post" keeps typed values (like passwords) out of the address bar
    // if the button is pressed before the page has finished loading.
    <form
      method="post"
      onSubmit={handleSubmit}
      onChange={() => setSent(false)}
      className="flex max-w-md flex-col gap-4"
    >
      {fields.map((field) =>
        field.type === "checkbox" ? (
          <label key={field.name} className="flex min-h-11 items-center gap-3 font-semibold">
            <input
              type="checkbox"
              name={field.name}
              disabled={disabled}
              defaultChecked={field.defaultValue}
              className="size-5 accent-primary"
            />
            {field.label}
          </label>
        ) : (
          <label key={field.name} className="flex flex-col gap-1.5 font-semibold">
            {field.label}
            <input
              type={field.type ?? "text"}
              name={field.name}
              disabled={disabled}
              defaultValue={field.defaultValue}
              step={field.step}
              min={field.min}
              autoComplete={field.type === "password" ? "new-password" : "off"}
              required
              className={inputStyle}
            />
          </label>
        ),
      )}
      <Pressable className="self-start">
        <button
          type="submit"
          disabled={disabled}
          className="min-h-11 rounded-full bg-primary px-5 font-semibold text-surface disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitLabel}
        </button>
      </Pressable>
      <p role="status" className="text-muted">
        {disabledReason ?? (sent ? "Nothing was sent: the API is not connected yet." : "")}
      </p>
    </form>
  );
}
