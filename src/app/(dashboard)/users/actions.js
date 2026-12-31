"use server";

// Runs only on our server. Never log or return the password or the token.
import { adminAction } from "@/lib/adminApi";
import { toOutcome } from "@/lib/adminResult";
import { readNewUser } from "@/lib/newUser";

export async function addUser(formData) {
  // Anyone can send a request here, so check again even though the form does too.
  const { user, error } = readNewUser(formData);
  if (error) return { error };

  // adminAction checks the cookie before it sends anything.
  return toOutcome(await adminAction("POST", "/users", user), user.password);
}
