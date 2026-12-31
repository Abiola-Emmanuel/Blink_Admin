import SampleForm from "@/components/SampleForm";
import { Card, PageHeader } from "@/components/ui";

export const metadata = { title: "Admins" };

export default function AdminsPage() {
  return (
    <>
      <PageHeader title="Admins" subtitle="Give someone access to this dashboard." />
      <Card title="Create admin">
        <SampleForm
          submitLabel="Create admin"
          reason="Creating admins isn't available yet."
          fields={[
            { name: "name", label: "Full name" },
            { name: "email", label: "Email", type: "email" },
            { name: "password", label: "Password", type: "password" },
          ]}
        />
      </Card>
    </>
  );
}
