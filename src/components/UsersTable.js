"use client";

import { startTransition, useActionState, useEffect, useLayoutEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { setSuspended } from "@/app/(dashboard)/users/actions";
import { runAction } from "@/lib/runAction";
import ConfirmDialog from "./ConfirmDialog";
import DataTable from "./DataTable";

// The users, with a question before each change and its result above the table.
export default function UsersTable(props) {
  const router = useRouter();
  const [asking, setAsking] = useState(null); // { action, row } while the dialog is open

  // `result` is what the last change gave back; `pending` is true while waiting.
  const [result, submit, pending] = useActionState(async (previous, { action, row }) => {
    const suspend = action === "suspend";
    const answer = await runAction(setSuspended, row.id, suspend);
    if (answer.leaving) return answer;

    setAsking(null);
    if (answer.error) return { error: `${row.name}: ${answer.error}`, offline: answer.offline };
    return { done: `${row.name} was ${suspend ? "suspended" : "unsuspended"}.` };
  }, {});

  // Load the table again, also after an error: the change may have been made.
  useEffect(() => {
    if (result.done || (result.error && !result.offline)) router.refresh();
  }, [result, router]);

  // Next.js keeps recent pages in memory. Don't come back to an open question.
  useLayoutEffect(() => () => setAsking(null), []);

  const busy = pending || Boolean(result.leaving);

  return (
    <div className="min-w-0">
      {/* Stays in view in a long table. Both lines are always here, so screen
          readers read a new message out. */}
      <div className="sticky top-3 z-10 font-medium wrap-anywhere">
        <p role="status" className={`${message} text-success`}>{!busy && result.done}</p>
        <p role="alert" className={`${message} text-danger`}>{!busy && result.error}</p>
      </div>
      <DataTable {...props} onUserAction={(action, row) => setAsking({ action, row })} />
      {asking && (
        <ConfirmDialog
          title={`${asking.action === "suspend" ? "Suspend" : "Unsuspend"} ${asking.row.name}?`}
          confirmLabel={asking.action === "suspend" ? "Suspend" : "Unsuspend"}
          busy={busy}
          onConfirm={() => startTransition(() => submit(asking))}
          onCancel={() => setAsking(null)}
        >
          <p className="wrap-anywhere text-muted">{asking.row.email}</p>
        </ConfirmDialog>
      )}
    </div>
  );
}

const message = "not-empty:mb-3 not-empty:rounded-xl not-empty:border not-empty:border-line not-empty:bg-surface not-empty:px-4 not-empty:py-3";
