import DataTable from "@/components/DataTable";
import { PageHeader } from "@/components/ui";
import { tickets } from "@/data/sample";

export const metadata = { title: "Support" };

export default function SupportPage() {
  return (
    <>
      <PageHeader title="Support" subtitle="Tickets raised by customers. These are samples." />
      <DataTable
        title="Support tickets"
        searchable
        rows={tickets}
        columns={[
          { key: "id", label: "Ticket" },
          { key: "subject", label: "Subject" },
          { key: "customer", label: "Customer" },
          { key: "status", label: "Status", type: "status" },
          { key: "id", label: "Change status", type: "ticketStatus" },
        ]}
      />
    </>
  );
}
