// Runs in the browser. Calls a Server Action and copes with it not answering.
import { unstable_rethrow } from "next/navigation";
import { UNCONFIRMED } from "./adminResult";

// Gives back the action's own answer, { error, offline: true } if the connection
// dropped (don't refresh then: it would open the browser's error page), or
// { leaving: true } if the admin is logged out and /login is opening.
export async function runAction(action, ...args) {
  try {
    return await action(...args);
  } catch (error) {
    unstable_rethrow(error); // a redirect to /login arrives here; let it through

    if (await alreadyLoggedOut()) {
      window.location.replace("/login");
      return { leaving: true };
    }
    return { error: UNCONFIRMED, offline: true };
  }
}

// An action fails if another tab logged out first, because the cookie is gone.
// proxy.js only lets /login open without a redirect when there is no cookie.
async function alreadyLoggedOut() {
  try {
    const response = await fetch("/login", { cache: "no-store" });
    return response.ok && !response.redirected;
  } catch {
    return false; // no connection, so we can't tell
  }
}
