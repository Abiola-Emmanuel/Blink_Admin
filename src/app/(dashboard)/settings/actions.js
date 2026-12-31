"use server";

import { adminAction } from "@/lib/adminApi";
import { toOutcome } from "@/lib/adminResult";
import { checkSettings } from "@/lib/settings";

// `input` holds only the settings that changed.
export async function saveSettings(input) {
  // Anyone can send a request here, so check again even though the form does too.
  const { changes, error } = checkSettings(input);
  if (error) return { error };

  return toOutcome(await adminAction("PATCH", "/settings", changes));
}
