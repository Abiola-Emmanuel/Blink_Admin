"use client";

import { useActionState, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { HiOutlineEye, HiOutlineEyeSlash } from "react-icons/hi2";
import { addUser } from "@/app/(dashboard)/users/actions";
import { runAction } from "@/lib/runAction";
import { Pressable } from "./animations";
import { inputStyle } from "./SampleForm";

const fields = [
  { name: "firstName", label: "First name" },
  { name: "lastName", label: "Last name" },
  { name: "email", label: "Email", type: "email" },
  { name: "phone", label: "Phone", type: "tel" },
];

const noSubscribe = () => () => {};

// Next.js keeps recent pages hidden in memory. Changing the key when this page
// is left throws the old form away, so a typed password doesn't stay behind.
export default function AddUserForm() {
  const [visit, setVisit] = useState(0);
  useLayoutEffect(() => () => setVisit((number) => number + 1), []);

  return <Form key={visit} />;
}

function Form() {
  const router = useRouter();
  const sending = useRef(false);
  const [shown, setShown] = useState(false);
  // False until this code runs in the browser. React saves up every press made
  // before then and sends them all, which would add the user more than once.
  const ready = useSyncExternalStore(noSubscribe, () => true, () => false);

  // `result` is what the last attempt gave back; `pending` is true while waiting.
  const [result, submit, pending] = useActionState(async (previous, formData) => {
    const answer = await runAction(addUser, formData);
    if (answer.leaving) return answer;

    sending.current = false;
    setShown(false);
    // React empties the form after each attempt. On an error, `typed` puts
    // everything back except the password.
    const typed = Object.fromEntries(fields.map(({ name }) => [name, formData.get(name)]));
    if (answer.error) return { error: answer.error, offline: answer.offline, typed };
    return { added: `${typed.firstName.trim()} ${typed.lastName.trim()} (${typed.email.trim()}) was added.` };
  }, {});

  // Load the table again, also after an error: the user may have been added.
  // Done after the message shows, so a slow reload can't hold it back.
  useEffect(() => {
    if (result.added || (result.error && !result.offline)) router.refresh();
  }, [result, router]);

  const busy = pending || Boolean(result.leaving);

  function handleSubmit(event) {
    // Ignore a second press while the first is still being sent.
    if (sending.current) event.preventDefault();
    sending.current = true;
  }

  return (
    <form action={submit} onSubmit={handleSubmit} className="flex max-w-md flex-col gap-4">
      {fields.map(({ name, label, type = "text" }) => (
        <label key={name} className="flex flex-col gap-1.5 font-semibold">
          {label}
          <input
            type={type}
            name={name}
            defaultValue={result.typed?.[name]}
            autoComplete="off"
            required
            className={inputStyle}
          />
        </label>
      ))}
      <div>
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
      <Pressable className="self-start">
        <button
          type="submit"
          disabled={!ready}
          aria-disabled={busy}
          className="flex min-h-11 items-center gap-2.5 rounded-full bg-primary px-5 font-semibold text-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary aria-disabled:opacity-60"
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
      {/* Both are always here, so screen readers read a new message out. */}
      <div>
        <p role="status" className="font-medium wrap-anywhere text-success">{!busy && result.added}</p>
        <p role="alert" className="font-medium wrap-anywhere text-danger">{!busy && result.error}</p>
      </div>
    </form>
  );
}
