// Asks the backend for admin data. Runs only on our server: this import makes
// the build fail if browser code ever uses this file. Never log the token.
import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AUTH_COOKIE } from "@/lib/authCookie";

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

async function request(path, token) {
  let response;

  try {
    response = await fetch(`${process.env.API_BASE_URL}/api/v1/admin${path}`, {
      headers: { Accept: "application/json", Authorization: `Bearer ${token}` },
      cache: "no-store", // always ask again, never keep a copy
      redirect: "error", // never pass the token on to another address
      signal: AbortSignal.timeout(TIMEOUT),
    });
  } catch (error) {
    return { error: connectionError(error) };
  }

  if (!response.ok) {
    await response.body?.cancel().catch(() => {}); // we don't need the rest
    return { error: "http", status: response.status };
  }

  try {
    return { data: await response.json() };
  } catch (error) {
    // The reply can also be cut off, or run out of time, while it is being read.
    const kind = error instanceof SyntaxError ? "not-json" : connectionError(error);
    return { error: kind, status: response.status };
  }
}

function connectionError(error) {
  return error?.name === "TimeoutError" ? "timeout" : "network";
}
