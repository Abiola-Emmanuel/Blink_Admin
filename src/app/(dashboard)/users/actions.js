"use server";

// Runs only on our server. Never log or return the password or the token.
import { adminAction } from "@/lib/adminApi";
import { toOutcome } from "@/lib/adminResult";
import { readNewUser } from "@/lib/newUser";
import { findChangeableUser, isSameEmail, USER_GONE } from "@/lib/userChecks";

export async function addUser(formData) {
  // Anyone can send a request here, so check again even though the form does too.
  const { user, error } = readNewUser(formData);
  if (error) return { error };

  // adminAction checks the cookie before it sends anything.
  return toOutcome(await adminAction("POST", "/users", user), user.password);
}

// `suspend` is what the admin asked for: true to suspend, false to unsuspend.
export async function setSuspended(userId, suspend) {
  if (typeof suspend !== "boolean") return { error: "Choose suspend or unsuspend." };

  const { user, error } = await findUser(userId);
  if (error) return { error };

  // The backend only flips the setting. If someone else changed it already,
  // sending this would do the opposite of what the admin asked for.
  if ((user.isSuspended === true) !== suspend) {
    const path = `/users/${encodeURIComponent(user._id)}/suspend`;
    return userOutcome(await adminAction("PATCH", path));
  }
  return { error: `This user is already ${suspend ? "suspended" : "active"}.` };
}

// `typedEmail` is what the admin typed to confirm. The page checks it too.
export async function deleteUser(userId, typedEmail) {
  const { user, error } = await findUser(userId);
  if (error) return { error };

  if (!isSameEmail(typedEmail, user.email)) {
    return { error: "That isn't this user's email, so nothing was deleted." };
  }
  return userOutcome(await adminAction("DELETE", `/users/${encodeURIComponent(user._id)}`));
}

// Asks the backend again, because the browser's copy may be old or made up.
// adminAction, not adminGet: only it can log the admin out from an action.
async function findUser(userId) {
  return findChangeableUser(await adminAction("GET", "/users"), userId);
}

function userOutcome(result) {
  return result.status === 404 ? { error: USER_GONE } : toOutcome(result);
}
