import { naira } from "./format.js";

// The settings an admin can change, with how each is checked and shown.
// `label` is for the confirmation; the form shows `title`, `hint` and the unit.
export const settingFields = [
  {
    name: "commissionRate",
    label: "Commission rate (%)",
    title: "Commission rate",
    hint: "The share Blink takes from each sale.",
    suffix: "%",
    max: 100,
    valid: (value) => Number.isFinite(value) && value >= 0 && value <= 100,
    rule: "Enter a commission rate from 0 to 100.",
    show: (value) => `${value}%`,
  },
  {
    name: "minimumPayout",
    label: "Minimum payout (₦)",
    title: "Minimum payout",
    hint: "The smallest amount a seller can withdraw.",
    prefix: "₦",
    valid: (value) => Number.isFinite(value) && value >= 0 && Number(value.toFixed(2)) === value,
    rule: "Enter a minimum payout of 0 or more, with at most 2 decimal places.",
    show: naira,
  },
  {
    name: "maintenanceMode",
    label: "Maintenance mode",
    title: "Maintenance mode",
    hint: "May stop people from using Blink while it is on.",
    valid: (value) => typeof value === "boolean",
    rule: "Maintenance mode must be on or off.",
    show: (value) => (value ? "On" : "Off"),
  },
];

// Compares what was typed with the current settings. Gives back { changes },
// with only what is different, or { error }.
export function readEdits(edits, settings) {
  return checkSettings(differences(edits, settings));
}

// True once something is different, also if it isn't a good value: pressing Save
// then says what is wrong with it.
export function hasEdits(edits, settings) {
  return Object.keys(differences(edits, settings)).length > 0;
}

function differences(edits, settings) {
  const changes = {};
  for (const { name } of settingFields) {
    const typed = edits[name];
    if (typed === undefined) continue;
    // Number("") is 0, so an empty box must not count as a number.
    const value = typeof typed === "string" ? Number(typed.trim() || NaN) : typed;
    if (value !== settings[name]) changes[name] = value;
  }
  return changes;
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
