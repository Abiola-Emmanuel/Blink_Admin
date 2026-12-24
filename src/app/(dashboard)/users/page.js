import { Suspense } from "react";
import DataTable from "@/components/DataTable";
import LoadError from "@/components/LoadError";
import SampleForm from "@/components/SampleForm";
import TableSkeleton from "@/components/TableSkeleton";
import { Card, PageHeader } from "@/components/ui";
import { adminGet } from "@/lib/adminApi";

export const metadata = { title: "Users" };

// Seconds the hosting may let this page run: a little over the 60 in adminApi.js.
export const maxDuration = 65;

const TITLE = "All users";
const columns = [
  { key: "name", label: "Name" },
  { key: "email", label: "Email" },
  { key: "status", label: "Status", type: "status" },
  { key: "id", label: "Actions", type: "userActions" },
];

export default function UsersPage() {
  return (
    <>
      <PageHeader title="Users" subtitle="Everyone with a Blink account." />
      {/* The rest of the page shows at once; the skeleton holds the table's place. */}
      <Suspense fallback={<TableSkeleton title={TITLE} columns={columns} />}>
        <UsersTable />
      </Suspense>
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

async function UsersTable() {
  const { data } = await adminGet("/users");
  if (!Array.isArray(data?.users)) return <LoadError title={TITLE} what="the users" />;

  return (
    <DataTable
      title={TITLE}
      searchable
      emptyMessage="No users yet."
      rows={data.users.map(toRow)}
      columns={columns}
    />
  );
}

// DataTable runs in the browser, and the backend also sends private fields such
// as password. So copy only what the table shows; never pass `user` itself on.
function toRow(user) {
  const name = [text(user?.firstName), text(user?.lastName)].filter(Boolean).join(" ");
  return {
    id: text(user?._id),
    name: name || "—",
    email: text(user?.email) || "—",
    status: user?.isSuspended === true ? "Suspended" : "Active",
  };
}

function text(value) {
  return typeof value === "string" ? value.trim() : "";
}
