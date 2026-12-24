"use server";

// Runs only on our server, so the browser never sees the backend call or the token.
// Never log the key, passcode or token here.
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AUTH_COOKIE } from "@/lib/authCookie";

const MISSING = "Enter your admin key and passcode.";
const REJECTED = "Admin key or passcode not accepted.";
const SERVER_PROBLEM = "Server not responding. Please try again.";

// The backend may be asleep and slow to wake up.
const TIMEOUT = 60_000;

export async function signIn(formData) {
  const keyText = formData.get("keyText");
  const passcode = formData.get("passcode");

  // Anyone can send a request here, so check again even though the form does too.
  if (typeof keyText !== "string" || typeof passcode !== "string" || !keyText.trim() || !passcode) {
    return { error: MISSING };
  }

  const { token, error } = await requestToken(keyText, passcode);
  if (error) return { error };

  const cookieStore = await cookies();
  cookieStore.set(AUTH_COOKIE, token, {
    httpOnly: true, // browser code cannot read it
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production", // HTTPS only once live
  });

  return { success: true };
}

// Forgets the token in this browser, then opens the login page.
export async function signOut() {
  const cookieStore = await cookies();
  cookieStore.delete(AUTH_COOKIE);

  // "replace" takes the dashboard page out of the browser's Back history.
  redirect("/login", "replace");
}

// Asks the backend for a token. Gives back { token } or { error }.
async function requestToken(keyText, passcode) {
  let response, data;

  try {
    response = await fetch(`${process.env.API_BASE_URL}/api/v1/admin/auth`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ keyText, passcode }),
      cache: "no-store",
      redirect: "error", // never pass the login details on to another address
      signal: AbortSignal.timeout(TIMEOUT),
    });
    data = await response.json();
  } catch {
    // No connection, took too long, or the reply was not JSON.
    return { error: SERVER_PROBLEM };
  }

  if (response.status === 200) {
    if (data?.status !== "SUCCESS") return { error: REJECTED };
    if (typeof data.token !== "string" || !data.token) return { error: SERVER_PROBLEM };
    return { token: data.token };
  }

  // 4xx means the backend refused what we sent. 408 (too slow) and 429 (too
  // many requests) are also 4xx, but say nothing about the details themselves.
  const refused = response.status >= 400 && response.status < 500;
  const busy = response.status === 408 || response.status === 429;
  return { error: refused && !busy ? REJECTED : SERVER_PROBLEM };
}
