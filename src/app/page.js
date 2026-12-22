import Link from "next/link";
import * as motion from "motion/react-client";
import { CountUp, FadeUp, HoverLift, Pressable } from "@/components/animations";
import DataTable from "@/components/DataTable";
import { Card, PageHeader } from "@/components/ui";
import { admin, dailyVolume, stats, tickets, transactions } from "@/data/sample";
import { naira } from "@/lib/format";

const statCards = [
  { label: "Transaction volume", value: stats.transactionVolume, format: "shortNaira", highlight: true },
  { label: "Total users", value: stats.totalUsers, format: "count" },
  { label: "Transactions", value: stats.transactions, format: "count" },
  { label: "Open tickets", value: stats.openTickets, format: "count" },
];

export default function OverviewPage() {
  const highest = Math.max(...dailyVolume.map((item) => item.amount));
  const recentTickets = tickets.filter((ticket) => ticket.status !== "Resolved").slice(0, 3);

  return (
    <>
      <PageHeader
        title={`Good morning, ${admin.name}`}
        subtitle="Here is what is happening on Blink. Figures are samples."
      >
        <Pressable>
          <Link
            href="/users#add-user"
            className="flex min-h-11 items-center rounded-full bg-ink px-5 font-semibold text-surface"
          >
            Add user
          </Link>
        </Pressable>
      </PageHeader>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 desk:grid-cols-[repeat(auto-fit,minmax(200px,1fr))]">
        {statCards.map((card, index) => (
          <FadeUp key={card.label} delay={index * 0.06}>
            <HoverLift
              className={`rounded-[18px] p-5 ${card.highlight ? "bg-primary text-surface" : "bg-surface"}`}
            >
              {card.label}
              <div className="mt-4 text-[32px] font-bold">
                <CountUp value={card.value} format={card.format} />
              </div>
            </HoverLift>
          </FadeUp>
        ))}
      </section>

      <div className="flex flex-wrap gap-4">
        <Card title="Volume, last 7 days" className="flex-[999_1_500px]">
          <div
            role="img"
            aria-label={`Daily transaction volume: ${dailyVolume
              .map((item) => `${item.day} ${naira(item.amount)}`)
              .join(", ")}`}
            className="grid h-37.5 grid-cols-7 items-end gap-2 sm:gap-5"
          >
            {dailyVolume.map((item, index) => (
              <motion.div
                key={item.day}
                initial={{ scaleY: 0 }}
                animate={{ scaleY: 1 }}
                transition={{ duration: 0.4, ease: "easeOut", delay: index * 0.015 }}
                title={naira(item.amount)}
                className={`rounded-lg ${item.amount === highest ? "bg-primary" : "bg-ink"}`}
                style={{ height: `${(item.amount / highest) * 100}%`, originY: 1 }}
              />
            ))}
          </div>
          <div
            aria-hidden="true"
            className="mt-2 grid grid-cols-7 gap-2 text-center text-xs text-muted sm:gap-5"
          >
            {dailyVolume.map((item) => (
              <span key={item.day}>{item.day}</span>
            ))}
          </div>
        </Card>

        <Card title="Support tickets" className="flex-[1_1_260px]">
          <ul className="flex flex-col gap-3">
            {recentTickets.map((ticket) => (
              <li key={ticket.id} className="rounded-xl bg-subtle p-3">
                <b>{ticket.subject}</b>
                <div className="text-muted">
                  {ticket.customer} · {ticket.status}
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <DataTable
        title="Recent transactions"
        searchable
        rows={transactions.slice(0, 3)}
        columns={[
          { key: "id", label: "Reference" },
          { key: "customer", label: "Customer" },
          { key: "amount", label: "Amount", type: "money" },
          { key: "status", label: "Status", type: "status" },
        ]}
      />
    </>
  );
}
