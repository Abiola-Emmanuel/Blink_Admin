"use client";

import { useActionState } from "react";
import { unstable_rethrow } from "next/navigation";
import { signOut } from "@/app/login/actions";
import { Pressable } from "./animations";
import { Icon } from "./links";

// "header" is the white pill on desktop; "menu" sits on the blue mobile menu.
const looks = {
  header: {
    button: "rounded-full bg-surface px-[18px] py-3 text-nav hover:text-primary focus-visible:outline-primary",
    message: "absolute top-full right-0 mt-1 whitespace-nowrap text-danger",
  },
  menu: {
    button: "min-h-12 w-full rounded-2xl bg-surface/12 px-4 text-lg text-surface focus-visible:outline-surface",
    message: "mt-2 text-center text-surface",
  },
};

export default function LogoutButton({ look }) {
  const style = looks[look];

  // `failed` is true if the last try didn't work; `pending` is true while waiting.
  const [failed, submit, pending] = useActionState(async () => {
    try {
      await signOut();
      return false;
    } catch (error) {
      unstable_rethrow(error); // the redirect to /login arrives here; let it through

      if (await alreadyLoggedOut()) {
        window.location.replace("/login");
        return false;
      }
      return true;
    }
  }, false);

  return (
    <form
      action={submit}
      onSubmit={(event) => pending && event.preventDefault()}
      className="relative"
    >
      <Pressable>
        <button
          type="submit"
          aria-disabled={pending}
          className={`flex items-center justify-center gap-2.5 font-semibold transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 ${style.button}`}
        >
          {pending ? (
            <span
              aria-hidden="true"
              className="size-4 animate-spin rounded-full border-2 border-current/35 border-t-current motion-reduce:animate-pulse"
            />
          ) : (
            look === "menu" && (
              <Icon>
                <path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9" />
              </Icon>
            )
          )}
          {pending ? "Logging out..." : "Log out"}
        </button>
      </Pressable>
      {/* Always here, so screen readers read a new message out. */}
      <div role="alert" className={`text-[13px] font-medium ${style.message}`}>
        {failed && !pending && "Couldn't log out. Please try again."}
      </div>
    </form>
  );
}

// Logging out fails if another tab did it first, because the cookie is gone.
// proxy.js only lets /login open without a redirect when there is no cookie.
async function alreadyLoggedOut() {
  try {
    const response = await fetch("/login", { cache: "no-store" });
    return response.ok && !response.redirected;
  } catch {
    return false; // no connection, so we can't tell
  }
}
