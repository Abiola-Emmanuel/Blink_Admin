import { Suspense } from "react";
import DataTable from "@/components/DataTable";
import LoadError from "@/components/LoadError";
import TableSkeleton from "@/components/TableSkeleton";
import { PageHeader } from "@/components/ui";
import { adminGet } from "@/lib/adminApi";
import { toTransactionRows } from "@/lib/transactions";

export const metadata = { title: "Transactions" };

// Seconds the hosting may let this page run: a little over the 60 in adminApi.js.
export const maxDuration = 65;

const TITLE = "All transactions";
// PENDING is the only status we have seen. Others show in a neutral colour
// until we know what they mean; add their colours here.
const colors = { Pending: "text-warning" };
const columns = [
  { key: "reference", label: "Reference" },
  { key: "item", label: "Item", wrap: true },
  { key: "buyer", label: "Buyer" },
  { key: "seller", label: "Seller" },
  { key: "amount", label: "Amount", type: "money" },
  { key: "status", label: "Status", type: "status", colors },
  { key: "date", label: "Date" },
];

export default function TransactionsPage() {
  return (
    <>
      <PageHeader title="Transactions" subtitle="Payments made on Blink." />
      <Suspense fallback={<TableSkeleton title={TITLE} columns={columns} />}>
        <TransactionsTable />
      </Suspense>
    </>
  );
}

async function TransactionsTable() {
  const { data } = await adminGet("/transactions");
  if (!Array.isArray(data?.transactions)) {
    return <LoadError title={TITLE} what="the transactions" />;
  }

  return (
    <DataTable
      title={TITLE}
      searchable
      emptyMessage="No transactions yet."
      rows={toTransactionRows(data.transactions)}
      columns={columns}
    />
  );
}
