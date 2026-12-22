import DataTable from "@/components/DataTable";
import { PageHeader } from "@/components/ui";
import { transactions } from "@/data/sample";

export const metadata = { title: "Transactions" };

export default function TransactionsPage() {
  return (
    <>
      <PageHeader title="Transactions" subtitle="Payments made on Blink. These are samples." />
      <DataTable
        title="All transactions"
        searchable
        rows={transactions}
        columns={[
          { key: "id", label: "Reference" },
          { key: "customer", label: "Customer" },
          { key: "amount", label: "Amount", type: "money" },
          { key: "status", label: "Status", type: "status" },
        ]}
      />
    </>
  );
}
