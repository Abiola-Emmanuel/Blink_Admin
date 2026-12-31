import { Suspense } from "react";
import AddUserForm from "@/components/AddUserForm";
import LoadError from "@/components/LoadError";
import TableSkeleton from "@/components/TableSkeleton";
import UsersTable from "@/components/UsersTable";
import { Card, PageHeader } from "@/components/ui";
import { adminGet } from "@/lib/adminApi";
import { isRegularUser } from "@/lib/userChecks";

export const metadata = { title: "Users" };

// Seconds the hosting may let this page run. Suspend and Delete ask the backend
// twice, and each may take the 60 in adminApi.js.
export const maxDuration = 125;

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
        <Users />
      </Suspense>
      <Card title="Add user" id="add-user">
        <AddUserForm />
      </Card>
    </>
  );
}

async function Users() {
  const { data } = await adminGet("/users");
  if (!Array.isArray(data?.users)) return <LoadError title={TITLE} what="the users" />;

  return (
    <UsersTable
      title={TITLE}
      searchable
      emptyMessage="No users yet."
      rows={data.users.map(toRow)}
      columns={columns}
    />
  );
}

// UsersTable runs in the browser, and the backend also sends private fields such
// as password. So copy only what the table shows; never pass `user` itself on.
function toRow(user) {
  const name = [text(user?.firstName), text(user?.lastName)].filter(Boolean).join(" ");
  return {
    id: text(user?._id),
    name: name || "—",
    email: text(user?.email) || "—",
    status: user?.isSuspended === true ? "Suspended" : "Active",
    canChange: isRegularUser(user) && Boolean(text(user._id)),
    canDelete: Boolean(text(user?.email)), // the admin types it to confirm
  };
}

function text(value) {
  return typeof value === "string" ? value.trim() : "";
}
