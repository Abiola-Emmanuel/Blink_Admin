// Turns plain numbers into the text shown on screen.

export function naira(amount) {
  return `₦${amount.toLocaleString("en-US")}`;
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
