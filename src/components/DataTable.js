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
  "min-h-9 rounded-full border border-field px-3 font-semibold disabled:cursor-not-allowed disabled:opacity-50";

function Cell({ column, row }) {
  const value = row[column.key];

  if (column.type === "money") return naira(value);

  if (column.type === "status") {
    return <span className={statusColors[value]}>● {value}</span>;
  }

  // The controls below are switched off until the API is connected.
  if (column.type === "userActions") {
    return (
      <div className="flex gap-2">
        <button type="button" disabled className={smallControl}>
          {row.status === "Suspended" ? "Unsuspend" : "Suspend"}
        </button>
        <button type="button" disabled className={`${smallControl} text-danger`}>
          Delete
        </button>
      </div>
    );
  }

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

// A card with a table inside and, if `searchable`, a box that filters the rows.
export default function DataTable({ title, columns, rows, searchable = false }) {
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const shown = needle
    ? rows.filter((row) => Object.values(row).join(" ").toLowerCase().includes(needle))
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
            className="min-h-11 rounded-xl border border-field px-3.5"
          />
        )}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left whitespace-nowrap">
          <thead>
            <tr>
              {columns.map((column) => (
                <th
                  key={column.label}
                  className="border-b border-line px-2 py-3 text-xs font-semibold text-muted"
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((row) => (
              <tr key={row.id}>
                {columns.map((column) => (
                  <td key={column.label} className="border-b border-line px-2 py-3">
                    <Cell column={column} row={row} />
                  </td>
                ))}
              </tr>
            ))}
            {shown.length === 0 && (
              <tr>
                <td colSpan={columns.length} className="px-2 py-3 text-muted">
                  Nothing found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </HoverLift>
  );
}
