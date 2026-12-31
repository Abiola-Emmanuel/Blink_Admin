// Finds the user an admin wants to change in a fresh reply from GET /users.
// Gives back { user } or { error }, a sentence for the admin.
export const USER_GONE = "This user no longer exists. They may already have been deleted.";
const NOT_CHECKED = "We couldn't check this user, so nothing was changed. Please try again.";
const PROTECTED = "Only regular users can be changed here, so nothing was changed.";

export function findChangeableUser(result, userId) {
  if (!Array.isArray(result.data?.users)) return { error: NOT_CHECKED };

  const user = userId && result.data.users.find((one) => one?._id === userId);
  if (!user) return { error: USER_GONE };
  return isRegularUser(user) ? { user } : { error: PROTECTED };
}

// Admins can appear in the list too. Anything but exactly "USER" is protected.
export function isRegularUser(user) {
  return user?.role === "USER";
}

// To delete a user, the admin types their email. Capitals and outer spaces
// don't matter. A user without an email never matches.
export function isSameEmail(typed, email) {
  if (typeof typed !== "string" || typeof email !== "string" || !email.trim()) return false;
  return typed.trim().toLowerCase() === email.trim().toLowerCase();
}
