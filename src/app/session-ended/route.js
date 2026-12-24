import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AUTH_COOKIE } from "@/lib/authCookie";

// Where adminGet sends an admin whose token the backend refused. A page can't
// delete cookies while it renders, so it happens here. The cookie must go
// before /login opens, or proxy.js would send the admin straight back.
// Never use a <Link> to this address: just preloading it would log the admin out.
export async function GET(request) {
  // The browser says where a request came from. Stop other websites from
  // logging the admin out. Showing a page here, not redirecting, avoids a loop.
  const from = request.headers.get("sec-fetch-site");
  if (from === "cross-site" || from === "same-site") {
    return new Response('<!doctype html><title>Blink</title><a href="/session-ended">Continue to sign in</a>', {
      status: 403,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    });
  }

  const cookieStore = await cookies();
  cookieStore.delete(AUTH_COOKIE);
  redirect("/login");
}
