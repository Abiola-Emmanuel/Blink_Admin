import SupportTickets from "@/components/SupportTickets";
import { PageHeader } from "@/components/ui";

export const metadata = { title: "Support" };

// Seconds the hosting may let this page run: a little over the 60 in adminApi.js.
export const maxDuration = 65;

export default function SupportPage() {
  return (
    <>
      <PageHeader title="Support" subtitle="Tickets raised by customers." />
      <SupportTickets />
    </>
  );
}
