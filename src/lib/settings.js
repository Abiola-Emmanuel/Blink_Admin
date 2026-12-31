import { naira } from "./format.js";

// The settings an admin can change, with how each is checked and shown.
export const settingFields = [
  {
    name: "commissionRate",
    label: "Commission rate (%)",
    max: 100,
    valid: (value) => Number.isFinite(value) && value >= 0 && value <= 100,
    rule: "Enter a commission rate from 0 to 100.",
    show: (value) => `${value}%`,
  },
  {
    name: "minimumPayout",
    label: "Minimum payout (₦)",
    valid: (value) => Number.isFinite(value) && value >= 0 && Number(value.toFixed(2)) === value,
    rule: "Enter a minimum payout of 0 or more, with at most 2 decimal places.",
    show: naira,
  },
  {
    name: "maintenanceMode",
    label: "Maintenance mode",
    valid: (value) => typeof value === "boolean",
    rule: "Maintenance mode must be on or off.",
    show: (value) => (value ? "On" : "Off"),
  },
];

// Compares what was typed with the current settings. Gives back { changes },
// with only what is different, or { error }.
export function readEdits(edits, settings) {
  const changes = {};
  for (const { name } of settingFields) {
    const typed = edits[name];
    if (typed === undefined) continue;
    // Number("") is 0, so an empty box must not count as a number.
    const value = typeof typed === "string" ? Number(typed.trim() || NaN) : typed;
    if (value !== settings[name]) changes[name] = value;
  }
  return checkSettings(changes);
}

// Copies only the settings we know, so nothing else can be slipped in.
export function checkSettings(input) {
  const changes = {};
  for (const { name, valid, rule } of settingFields) {
    const value = input?.[name];
    if (value === undefined) continue;
    if (!valid(value)) return { error: rule };
    changes[name] = value;
  }
  return Object.keys(changes).length > 0 ? { changes } : { error: "Nothing has changed yet." };
}
