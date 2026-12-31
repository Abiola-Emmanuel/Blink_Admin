"use client";

import { useActionState, useRef, useState } from "react";
import { HiOutlineEye, HiOutlineEyeSlash, HiOutlineXMark } from "react-icons/hi2";
import { addUser } from "@/app/(dashboard)/users/actions";
import { runAction } from "@/lib/runAction";
import { Pressable } from "./animations";
import Dialog, { dialogButton } from "./Dialog";
import { inputStyle } from "./SampleForm";

const fields = [
  { name: "firstName", label: "First name" },
  { name: "lastName", label: "Last name" },
  { name: "email", label: "Email", type: "email", wide: true },
  { name: "phone", label: "Phone", type: "tel", wide: true },
];

// The "Add user" dialog. `onResult` gets { added } or { error, offline } after
// each attempt. AddUser.js removes the dialog after a success.
export default function AddUserForm({ onResult, onClose }) {
  const firstField = useRef(null);
  const sending = useRef(false);
  const [shown, setShown] = useState(false);

  // `result` is what the last attempt gave back; `pending` is true while waiting.
  const [result, submit, pending] = useActionState(async (previous, formData) => {
    const answer = await runAction(addUser, formData);
    if (answer.leaving) return answer;

    sending.current = false;
    setShown(false);
    // React empties the form after each attempt. On an error, `typed` puts
    // everything back except the password.
    const typed = Object.fromEntries(fields.map(({ name }) => [name, formData.get(name)]));
    if (answer.error) {
      onResult(answer);
      return { error: answer.error, typed };
    }
    onResult({ added: `${typed.firstName.trim()} ${typed.lastName.trim()} (${typed.email.trim()}) was added.` });
    return {};
  }, {});

  const busy = pending || Boolean(result.leaving);

  const cancel = () => {
    if (!busy) onClose();
  };

  function handleSubmit(event) {
    // Ignore a second press while the first is still being sent.
    if (sending.current) event.preventDefault();
    sending.current = true;
  }

  return (
    <Dialog title="Add user" busy={busy} sheet focus={firstField} onClose={onClose}>
      <button
        type="button"
        onClick={cancel}
        aria-disabled={busy}
        aria-label="Close"
        className="absolute top-3 right-3 flex size-11 items-center justify-center rounded-full text-muted focus-visible:outline-2 focus-visible:outline-primary aria-disabled:opacity-60 desk:top-4.5 desk:right-4.5"
      >
        <HiOutlineXMark aria-hidden="true" className="size-6" />
      </button>
      <form action={submit} onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
        {fields.map(({ name, label, type = "text", wide }, index) => (
          <label key={name} className={`flex flex-col gap-1.5 font-semibold ${wide ? "col-span-2" : ""}`}>
            {label}
            <input
              ref={index === 0 ? firstField : undefined}
              type={type}
              name={name}
              defaultValue={result.typed?.[name]}
              autoComplete="off"
              required
              className={inputStyle}
            />
          </label>
        ))}
        <div className="col-span-2">
          <label htmlFor="new-password" className="font-semibold">
            Password
          </label>
          <div className="relative mt-1.5">
            {/* ms-reveal is Edge's own eye button; ours replaces it. */}
            <input
              id="new-password"
              type={shown ? "text" : "password"}
              name="password"
              autoComplete="new-password"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              required
              className={`${inputStyle} pr-13 [&::-ms-reveal]:hidden`}
            />
            <button
              type="button"
              onClick={() => setShown(!shown)}
              aria-label={shown ? "Hide password" : "Show password"}
              className="absolute inset-y-0 right-0.5 flex w-11 items-center justify-center rounded-xl text-muted focus-visible:outline-2 focus-visible:outline-primary"
            >
              {shown ? (
                <HiOutlineEyeSlash aria-hidden="true" className="size-5" />
              ) : (
                <HiOutlineEye aria-hidden="true" className="size-5" />
              )}
            </button>
          </div>
        </div>
        {/* Always here, so screen readers read a new message out. */}
        <p role="alert" className="col-span-2 font-medium wrap-anywhere text-danger empty:-mb-4">
          {!busy && result.error}
        </p>
        <div className="col-span-2 flex justify-end gap-2">
          <Pressable className="max-desk:flex-1">
            <button
              type="button"
              onClick={cancel}
              aria-disabled={busy}
              className={`${dialogButton} border border-field max-desk:w-full`}
            >
              Cancel
            </button>
          </Pressable>
          <Pressable className="max-desk:flex-1">
            <button
              type="submit"
              aria-disabled={busy}
              className={`${dialogButton} flex items-center justify-center gap-2.5 bg-primary text-surface max-desk:w-full`}
            >
              {busy && (
                <span
                  aria-hidden="true"
                  className="size-4 animate-spin rounded-full border-2 border-surface/35 border-t-surface motion-reduce:animate-pulse"
                />
              )}
              {busy ? "Adding user..." : "Add user"}
            </button>
          </Pressable>
        </div>
      </form>
    </Dialog>
  );
}
