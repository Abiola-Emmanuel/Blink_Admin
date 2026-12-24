import { lagosDate, statusLabel, text } from "@/lib/format";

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

// A missing or broken date counts as the oldest, so it goes to the bottom.
function timeOf(transaction) {
  return Date.parse(text(transaction?.createdAt)) || 0;
}
