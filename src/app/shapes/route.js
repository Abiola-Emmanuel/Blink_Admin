import { adminGet } from "@/lib/adminApi";
import { describe } from "./describe";

// TEMPORARY, development only: delete this folder once the pages are connected.
// Open /shapes while signed in. It prints what each response looks like (field
// names and types, not values) in the terminal running `npm run dev`.
const ROUTES = ["/overview", "/transactions", "/support-tickets", "/settings"];

export async function GET() {
  if (process.env.NODE_ENV !== "development") {
    return new Response("Not found", { status: 404 });
  }

  // allSettled waits for all four, even if one of them throws.
  const results = await Promise.allSettled(ROUTES.map((path) => adminGet(path)));

  results.forEach((result, index) => {
    console.log(`\n===== GET ${ROUTES[index]} =====\n${report(result)}`);
  });
  console.log("\n===== end of shapes =====\n");

  // adminGet throws to send a logged-out admin to /session-ended. Let it,
  // but only now that everything has been printed.
  const thrown = results.find((result) => result.status === "rejected");
  if (thrown) throw thrown.reason;

  return new Response("Done. The shapes are in the terminal running npm run dev.");
}

function report({ status, value }) {
  if (status === "rejected") return "FAILED: not signed in, or the backend answered 401";
  if (value.error) return `FAILED: ${value.error} ${value.status ?? ""}`.trim();
  return describe(value.data);
}
