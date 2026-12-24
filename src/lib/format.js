// Turns plain values into the text shown on screen.

export function naira(amount) {
  return `₦${amount.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
}

// Short form for big totals, e.g. 8400000 -> ₦8.4M
export function shortNaira(amount) {
  const short = new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(amount);
  return `₦${short}`;
}

export function count(number) {
  return number.toLocaleString("en-US");
}

// Text without spaces around it, or "" if the value is missing or isn't text.
export function text(value) {
  return typeof value === "string" ? value.trim() : "";
}

// IN_PROGRESS -> "In progress"
export function statusLabel(status) {
  const words = text(status).toLowerCase().replace(/[_\s-]+/g, " ").trim();
  return words ? words[0].toUpperCase() + words.slice(1) : "—";
}

const lagosFormat = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  hour12: true,
  timeZone: "Africa/Lagos",
});

// "2025-12-24T14:05:00.000Z" -> "24 Dec 2025, 03:05 pm"
export function lagosDate(value) {
  const date = new Date(text(value)); // missing or broken text gives an invalid date
  return Number.isNaN(date.getTime()) ? "—" : lagosFormat.format(date);
}
