import { Card, EmptyState, PageHeader } from "@/components/ui";

export const metadata = { title: "Admins" };

export default function AdminsPage() {
  return (
    <>
      <PageHeader title="Admins" subtitle="Give someone access to this dashboard." />
      <Card>
        <EmptyState page="/admins" title="Creating admins isn't available yet">
          When it is ready, you can add an admin here.
        </EmptyState>
      </Card>
    </>
  );
}
