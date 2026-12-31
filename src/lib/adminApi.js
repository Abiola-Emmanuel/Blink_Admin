// Asks the backend for admin data. Runs only on our server: this import makes
// the build fail if browser code ever uses this file. Never log the token.
import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { failureLine } from "@/lib/adminResult";
import { AUTH_COOKIE } from "@/lib/authCookie";

const DEV = process.env.NODE_ENV === "development";

// The backend may be asleep and slow to wake up.
const TIMEOUT = 60_000;

// GETs an admin route, e.g. adminGet("/users"). Gives back { data }, or
// { error, status } where error is "timeout", "network", "http" or "not-json".
// Call it inside <Suspense>, and not inside try/catch: redirect() works by throwing.
export async function adminGet(path) {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE)?.value;
  if (!token) redirect("/session-ended");

  const result = await request(path, token);

  // Only a 401 means the token is no good. Other errors keep the admin logged in.
  if (result.status === 401) redirect("/session-ended");
  return result;
}

// Sends a change from a Server Action, e.g. adminAction("POST", "/users", user).
// Gives back the same as adminGet, plus `message` for some refusals; toOutcome()
// in adminResult.js turns that into words. Never repeat it automatically after
// an error: the change may have been saved. Not inside try/catch, as above.
export async function adminAction(method, path, body) {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE)?.value;
  const started = Date.now();
  // `devMessage` is only for the terminal, so it is taken out of the result.
  const { devMessage, ...result } = token
    ? await request(path, token, method, body)
    : { status: 401 };

  if (DEV && token) {
    const seconds = (Date.now() - started) / 1000;
    const secrets = [body?.password, token];
    const line = failureLine({ method, path, result, devMessage, seconds, secrets });
    if (line) console.error(line);
  }

  if (result.status === 401) {
    // The cookie must go first, or proxy.js would send the admin back from /login.
    cookieStore.delete(AUTH_COOKIE);
    redirect("/login", "replace");
  }
  return result;
}

async function request(path, token, method = "GET", body) {
  let response;

  try {
    response = await fetch(`${process.env.API_BASE_URL}/api/v1/admin${path}`, {
      method,
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
        ...(body && { "Content-Type": "application/json" }),
      },
      body: body && JSON.stringify(body),
      cache: "no-store", // always ask again, never keep a copy
      redirect: "error", // never pass the token on to another address
      signal: AbortSignal.timeout(TIMEOUT),
    });
  } catch (error) {
    return { error: connectionError(error) };
  }

  // These say what was wrong with the details we sent.
  if ([400, 409, 422].includes(response.status)) {
    const reply = await response.json().catch(() => null);
    return { error: "http", status: response.status, message: reply?.message };
  }

  if (!response.ok) {
    if (DEV && method !== "GET") {
      const reply = await response.json().catch(() => null);
      return { error: "http", status: response.status, devMessage: reply?.message };
    }
    await response.body?.cancel().catch(() => {}); // we don't need the rest
    return { error: "http", status: response.status };
  }

  try {
    const reply = await response.text();
    const data = reply.trim() ? JSON.parse(reply) : null; // null: an empty reply
    return { data, status: response.status };
  } catch (error) {
    // The reply can also be cut off, or run out of time, while it is being read.
    const kind = error instanceof SyntaxError ? "not-json" : connectionError(error);
    return { error: kind, status: response.status };
  }
}

function connectionError(error) {
  return error?.name === "TimeoutError" ? "timeout" : "network";
}
