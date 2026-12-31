import { lagosDate, statusLabel, text } from "@/lib/format";

// PENDING is the only status we have seen. Others show in a neutral colour
// until we know what they mean; add their colours here.
const colors = { Pending: "text-warning" };
export const transactionColumns = [
  { key: "reference", label: "Reference" },
  { key: "item", label: "Item", wrap: true },
  { key: "buyer", label: "Buyer" },
  { key: "seller", label: "Seller" },
  { key: "amount", label: "Amount", type: "money" },
  { key: "status", label: "Status", type: "status", colors },
  { key: "date", label: "Date" },
];

// Turns the backend's transactions into table rows, newest first.
// The rows go to the browser, so copy only what the table shows: the backend
// also sends emails and fees, and those must stay on our server.
export function toTransactionRows(transactions) {
  return [...transactions]
    .sort((a, b) => timeOf(b) - timeOf(a))
    .map((transaction) => ({
      id: text(transaction?._id),
      reference: text(transaction?.paystackReference) || "—",
      item: text(transaction?.listing?.title) || "—",
      buyer: fullName(transaction?.buyer),
      seller: fullName(transaction?.seller),
      amount: Number.isFinite(transaction?.amount) ? transaction.amount : null, // in naira
      status: statusLabel(transaction?.status),
      date: lagosDate(transaction?.createdAt),
    }));
}

// The person is missing if their account was deleted.
function fullName(person) {
  return [text(person?.firstName), text(person?.lastName)].filter(Boolean).join(" ") || "—";
}

const DAY = 24 * 60 * 60 * 1000;
const lagosDay = new Intl.DateTimeFormat("en-GB", { dateStyle: "short", timeZone: "Africa/Lagos" });
const lagosWeekday = new Intl.DateTimeFormat("en-GB", { weekday: "short", timeZone: "Africa/Lagos" });

// How many transactions were made on each of the last 7 days in Lagos, oldest
// day first and today last: [{ day: "Mon", total: 2 }, ...]
export function countLast7Days(transactions) {
  const totals = new Map();
  for (const transaction of transactions) {
    const time = timeOf(transaction);
    if (!time) continue; // no usable date
    const date = lagosDay.format(time);
    totals.set(date, (totals.get(date) ?? 0) + 1);
  }

  const now = Date.now();
  return [6, 5, 4, 3, 2, 1, 0].map((daysAgo) => {
    const time = now - daysAgo * DAY;
    return { day: lagosWeekday.format(time), total: totals.get(lagosDay.format(time)) ?? 0 };
  });
}

// A missing or broken date counts as the oldest, so it goes to the bottom.
function timeOf(transaction) {
  return Date.parse(text(transaction?.createdAt)) || 0;
}
