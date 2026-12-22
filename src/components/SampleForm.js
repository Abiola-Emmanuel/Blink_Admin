"use client";

import { useState } from "react";
import { Pressable } from "./animations";

const inputStyle = "min-h-11 w-full rounded-xl border border-field px-3.5 font-normal max-desk:text-base";

// A form that looks real but sends nothing yet.
export default function SampleForm({ fields, submitLabel }) {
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
          className="min-h-11 rounded-full bg-primary px-5 font-semibold text-surface"
        >
          {submitLabel}
        </button>
      </Pressable>
      <p role="status" className="text-muted">
        {sent ? "Nothing was sent: the API is not connected yet." : ""}
      </p>
    </form>
  );
}
