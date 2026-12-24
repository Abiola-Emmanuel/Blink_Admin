"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Pressable } from "./animations";
import { Card } from "./ui";

// Shown in place of data that couldn't be loaded, e.g. what="the users".
export default function LoadError({ title, what }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  // refresh() asks our server for this page's data again, without a full reload.
  const retry = () => {
    if (!pending) startTransition(() => router.refresh());
  };

  return (
    <Card title={title}>
      <p role="alert" className="mb-4 text-muted">
        Couldn&apos;t load {what}. The server may be waking up. Please try again.
      </p>
      <Pressable className="w-fit">
        <button
          type="button"
          onClick={retry}
          aria-disabled={pending}
          className="min-h-11 rounded-full bg-primary px-5 font-semibold text-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary aria-disabled:opacity-60"
        >
          {pending ? "Trying again..." : "Try again"}
        </button>
      </Pressable>
    </Card>
  );
}
