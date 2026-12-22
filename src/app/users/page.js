import DataTable from "@/components/DataTable";
import SampleForm from "@/components/SampleForm";
import { Card, PageHeader } from "@/components/ui";
import { users } from "@/data/sample";

export const metadata = { title: "Users" };

export default function UsersPage() {
  return (
    <>
      <PageHeader title="Users" subtitle="Everyone with a Blink account. These are samples." />
      <DataTable
        title="All users"
        searchable
        rows={users}
        columns={[
          { key: "name", label: "Name" },
          { key: "email", label: "Email" },
          { key: "status", label: "Status", type: "status" },
          { key: "id", label: "Actions", type: "userActions" },
        ]}
      />
      <Card title="Add user" id="add-user">
        <SampleForm
          submitLabel="Add user"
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
