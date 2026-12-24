import { Suspense } from "react";
import LoadError from "./LoadError";
import { Card } from "./ui";
import { adminGet } from "@/lib/adminApi";
import { count } from "@/lib/format";

const TITLE = "Support tickets";

// Loads the tickets by itself, so the page around it shows at once.
export default function SupportTickets() {
  return (
    <Suspense fallback={<Loading />}>
      <Tickets />
    </Suspense>
  );
}

async function Tickets() {
  const { data } = await adminGet("/support-tickets");
  if (!Array.isArray(data?.tickets)) return <LoadError title={TITLE} what="the support tickets" />;

  const total = data.tickets.length;
  if (total === 0) {
    return (
      <Card title={TITLE}>
        <p className="text-muted">No support tickets yet.</p>
      </Card>
    );
  }

  // We have never seen a ticket, so we don't know its fields. Show only how
  // many there are until we do.
  return (
    <Card title={TITLE}>
      <p className="font-semibold">
        {count(total)} {total === 1 ? "ticket" : "tickets"}
      </p>
      <p className="mt-1 text-muted">Ticket details aren&apos;t connected yet.</p>
    </Card>
  );
}

function Loading() {
  return (
    <Card title={TITLE}>
      <p role="status" className="sr-only">Loading support tickets...</p>
      <div aria-hidden="true" className="h-3.5 w-44 animate-pulse rounded-full bg-line motion-reduce:animate-none" />
    </Card>
  );
}
