"use client";

import { useState } from "react";
import { HoverLift } from "./animations";
import { naira } from "@/lib/format";

const statusColors = {
  Successful: "text-success",
  Active: "text-success",
  Resolved: "text-success",
  Pending: "text-warning",
  "In progress": "text-warning",
  Failed: "text-danger",
  Open: "text-danger",
  Suspended: "text-danger",
};

const smallControl =
  "min-h-9 max-desk:min-h-11 rounded-full border border-field px-3 font-semibold disabled:cursor-not-allowed disabled:opacity-50";

// null means the backend didn't send an amount.
function money(value) {
  return value == null ? "—" : naira(value);
}

function Cell({ column, row, onUserAction }) {
  const value = row[column.key];

  if (column.type === "money") return money(value);

  if (column.type === "status") {
    // A column can bring its own `colors`. A status without one is plain text.
    const color = (column.colors ?? statusColors)[value];
    return color ? <span className={color}>● {value}</span> : value;
  }

  if (column.type === "userActions") {
    if (!row.canChange) return <span className="text-muted">Can&apos;t be changed</span>;

    const action = row.status === "Suspended" ? "unsuspend" : "suspend";
    return (
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => onUserAction(action, row)}
          aria-label={`${action === "suspend" ? "Suspend" : "Unsuspend"} ${row.name}`}
          className={smallControl}
        >
          {action === "suspend" ? "Suspend" : "Unsuspend"}
        </button>
        <button
          type="button"
          disabled={!row.canDelete}
          onClick={() => onUserAction("delete", row)}
          aria-label={`Delete ${row.name}`}
          className={`${smallControl} text-danger`}
        >
          Delete
        </button>
      </div>
    );
  }

  // Switched off until the API is connected.
  if (column.type === "ticketStatus") {
    return (
      <select
        disabled
        defaultValue={row.status}
        aria-label={`Change status of ${row.id}`}
        className={smallControl}
      >
        <option>Open</option>
        <option>In progress</option>
        <option>Resolved</option>
      </select>
    );
  }

  return value;
}

// What the search looks through. The hidden id behind the buttons is left out,
// or typing "a" would match users for no reason anyone could see.
function visibleText(row, columns) {
  return columns
    .filter((column) => column.type !== "userActions")
    .map((column) => {
      const value = row[column.key];
      // So both "12500" and "12,500" find the same amount.
      return column.type === "money" ? `${value ?? ""} ${money(value)}` : value;
    })
    .join(" ")
    .toLowerCase();
}

// A card with a table inside and, if `searchable`, a box that filters the rows.
// `emptyMessage` shows when there are no rows at all. A "userActions" column
// calls `onUserAction(action, row)` when one of its buttons is pressed.
export default function DataTable({
  title,
  columns,
  rows,
  searchable = false,
  emptyMessage = "Nothing found.",
  onUserAction,
}) {
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const shown = needle
    ? rows.filter((row) => visibleText(row, columns).includes(needle))
    : rows;

  return (
    <HoverLift as="section" className="min-w-0 rounded-[18px] bg-surface p-5">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold">{title}</h2>
        {searchable && (
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label={`Search ${title.toLowerCase()}`}
            placeholder="Search"
            className="min-h-11 rounded-xl border border-field px-3.5 max-desk:w-full max-desk:text-base"
          />
        )}
      </div>
      {/* On mobile each row becomes a small block of "label: value" lines.
          The roles keep it a table for screen readers. */}
      <div className="overflow-x-auto">
        <table
          role="table"
          className="w-full border-collapse text-left whitespace-nowrap max-desk:block max-desk:whitespace-normal"
        >
          <thead role="rowgroup" className="max-desk:sr-only">
            <tr role="row">
              {columns.map((column) => (
                <th
                  key={column.label}
                  role="columnheader"
                  className="border-b border-line px-2 py-3 text-xs font-semibold text-muted"
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody role="rowgroup" className="max-desk:block">
            {shown.map((row, index) => (
              <tr
                key={row.id || index}
                role="row"
                className="max-desk:block max-desk:border-b max-desk:border-line max-desk:py-2"
              >
                {columns.map((column) => (
                  <td
                    key={column.label}
                    role="cell"
                    className="border-line px-2 py-3 max-desk:flex max-desk:items-center max-desk:justify-between max-desk:gap-3 max-desk:px-0 max-desk:py-1.5 desk:border-b"
                  >
                    <span aria-hidden="true" className="shrink-0 text-xs text-muted desk:hidden">
                      {column.label}
                    </span>
                    <div
                      className={`min-w-0 wrap-anywhere max-desk:text-right ${column.wrap ? "desk:min-w-40 desk:whitespace-normal" : ""}`}
                    >
                      <Cell column={column} row={row} onUserAction={onUserAction} />
                    </div>
                  </td>
                ))}
              </tr>
            ))}
            {shown.length === 0 && (
              <tr role="row" className="max-desk:block">
                <td role="cell" colSpan={columns.length} className="px-2 py-3 text-muted max-desk:block">
                  {rows.length === 0 ? emptyMessage : "Nothing found."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </HoverLift>
  );
}
