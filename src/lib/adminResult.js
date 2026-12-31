// Turns what the backend answered to a change into { success: true } or
// { error }, where error is a sentence for the admin.
export const UNCONFIRMED = "We couldn't confirm this. Check before trying again.";
const REFUSED = "The server didn't accept this. Check the details and try again.";
const FAILED = "That didn't work. Please try again later.";

// `result` comes from request() in adminApi.js. `secret` is anything typed that
// must not come back to the browser inside the backend's message.
export function toOutcome(result, secret) {
  if (!result.error) {
    const status = result.data?.status; // an empty reply has none, and that's fine
    return status == null || status === "SUCCESS" ? { success: true } : { error: FAILED };
  }

  // No clear answer. The change may still have been saved.
  if (result.error !== "http" || result.status === 408 || result.status >= 500) {
    return { error: UNCONFIRMED };
  }

  if ([400, 409, 422].includes(result.status)) {
    return { error: safeMessage(result.message, secret) ?? REFUSED };
  }
  return { error: FAILED };
}

function safeMessage(message, secret) {
  if (typeof message !== "string" || !message.trim() || message.length > 200) return null;
  if (secret && message.includes(secret)) return null;
  return message.trim();
}

// One terminal line about a change that failed, or null if it worked. Only
// adminApi.js uses it, and only in development. `secrets` are the password and
// the token: a message with one of them in it is hidden.
export function failureLine({ method, path, result, devMessage, seconds, secrets }) {
  if (toOutcome(result).success) return null;

  const parts = [
    `${method} ${path.replace(/^\/users\/[^/]+/, "/users/:userId")}`,
    `HTTP ${result.status ?? "none"}`,
    `kind: ${result.error ?? "status not SUCCESS"}`,
    `${seconds.toFixed(1)}s`,
  ];

  const message = devMessage ?? result.message ?? result.data?.message;
  if (typeof message === "string" && message.length < 300) {
    const secret = secrets.some((text) => text && holds(message, text));
    // JSON.stringify keeps a message with line breaks on one line.
    parts.push(`message: ${secret ? "(hidden: contains a secret)" : JSON.stringify(message)}`);
  }
  return `[admin change failed] ${parts.join(" | ")}`;
}

// Ignores capitals and outer spaces, in case the backend tidied the text first.
function holds(message, secret) {
  return message.toLowerCase().includes(secret.trim().toLowerCase());
}
