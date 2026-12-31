"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AddUserForm from "./AddUserForm";
import { Pressable } from "./animations";
import { PageHeader } from "./ui";
import { message } from "./UsersTable";

// The top of the Users page: the title, the "Add user" button with its dialog,
// and the message after a user was added.
export default function AddUser() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [result, setResult] = useState({}); // what the last attempt gave back

  function open() {
    setResult({});
    setIsOpen(true);
  }

  function close() {
    setResult({});
    setIsOpen(false);
  }

  // Overview links to /users#add-user. Take #add-user out of the address at once,
  // so refreshing or going back can't open the dialog again.
  useEffect(() => {
    // The timer is for development, where React runs this twice.
    const timer = setTimeout(() => {
      if (window.location.hash !== "#add-user") return;
      window.history.replaceState(null, "", "/users");
      open();
    });
    return () => clearTimeout(timer);
  }, []);

  // Next.js keeps recent pages in memory. Don't come back to an open dialog, a
  // typed password or an old message.
  useLayoutEffect(() => close, []);

  // Load the table again, also after an error: the user may have been added.
  useEffect(() => {
    if (result.added || (result.error && !result.offline)) router.refresh();
  }, [result, router]);

  function handleResult(answer) {
    setResult(answer);
    if (answer.added) setIsOpen(false); // after an error it stays open and says why
  }

  return (
    <div>
      <PageHeader title="Users" subtitle="Everyone with a Blink account.">
        <Pressable>
          <button
            type="button"
            onClick={open}
            className="min-h-11 rounded-full bg-ink px-5 font-semibold text-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Add user
          </button>
        </Pressable>
      </PageHeader>
      {/* Always here, so screen readers read a new message out. */}
      <p role="status" className={`${message} font-medium wrap-anywhere text-success not-empty:mt-4`}>
        {result.added}
      </p>
      {isOpen && <AddUserForm onResult={handleResult} onClose={close} />}
    </div>
  );
}
