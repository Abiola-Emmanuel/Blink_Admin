"use client";

import { startTransition, useActionState, useEffect, useLayoutEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { deleteUser, setSuspended } from "@/app/(dashboard)/users/actions";
import { runAction } from "@/lib/runAction";
import { isSameEmail } from "@/lib/userChecks";
import ConfirmDialog from "./ConfirmDialog";
import DataTable from "./DataTable";
import { inputStyle } from "./SampleForm";

const words = {
  suspend: { label: "Suspend", done: "suspended" },
  unsuspend: { label: "Unsuspend", done: "unsuspended" },
  delete: { label: "Delete", done: "deleted" },
};

// The users, with a question before each change and its result above the table.
export default function UsersTable(props) {
  const router = useRouter();
  const [asking, setAsking] = useState(null); // { action, row } while the dialog is open
  const [typedEmail, setTypedEmail] = useState("");

  // `result` is what the last change gave back; `pending` is true while waiting.
  const [result, submit, pending] = useActionState(async (previous, { action, row }) => {
    const answer =
      action === "delete"
        ? await runAction(deleteUser, row.id, typedEmail)
        : await runAction(setSuspended, row.id, action === "suspend");
    if (answer.leaving) return answer;

    setAsking(null);
    if (answer.error) return { error: `${row.name}: ${answer.error}`, offline: answer.offline };
    return { done: `${row.name} was ${words[action].done}.` };
  }, {});

  // Load the table again, also after an error: the change may have been made.
  useEffect(() => {
    if (result.done || (result.error && !result.offline)) router.refresh();
  }, [result, router]);

  // Next.js keeps recent pages in memory. Don't come back to an open question.
  useLayoutEffect(() => () => setAsking(null), []);

  const busy = pending || Boolean(result.leaving);
  const deleting = asking?.action === "delete";

  function ask(action, row) {
    setTypedEmail("");
    setAsking({ action, row });
  }

  return (
    <div className="min-w-0">
      {/* Stays in view in a long table. Both lines are always here, so screen
          readers read a new message out. */}
      <div className="sticky top-3 z-10 font-medium wrap-anywhere">
        <p role="status" className={`${message} not-empty:mb-3 text-success`}>{!busy && result.done}</p>
        <p role="alert" className={`${message} not-empty:mb-3 text-danger`}>{!busy && result.error}</p>
      </div>
      <DataTable {...props} onUserAction={ask} />
      {asking && (
        <ConfirmDialog
          title={`${words[asking.action].label} ${asking.row.name}?`}
          confirmLabel={words[asking.action].label}
          busy={busy}
          blocked={deleting && !isSameEmail(typedEmail, asking.row.email)}
          danger={deleting}
          onConfirm={() => startTransition(() => submit(asking))}
          onCancel={() => setAsking(null)}
        >
          <p className="wrap-anywhere text-muted">{asking.row.email}</p>
          {deleting && (
            <>
              <p>You may not be able to undo this.</p>
              <label className="flex flex-col gap-1.5 font-semibold">
                Type the user&apos;s email to confirm
                <input
                  type="text"
                  inputMode="email"
                  value={typedEmail}
                  onChange={(event) => setTypedEmail(event.target.value)}
                  readOnly={busy}
                  autoComplete="off"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  className={inputStyle}
                />
              </label>
            </>
          )}
        </ConfirmDialog>
      )}
    </div>
  );
}

export const message = "not-empty:rounded-xl not-empty:border not-empty:border-line not-empty:bg-surface not-empty:px-4 not-empty:py-3";
