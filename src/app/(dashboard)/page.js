import { cache, Suspense } from "react";
import Link from "next/link";
import * as motion from "motion/react-client";
import { CountUp, FadeUp, HoverLift, Pressable } from "@/components/animations";
import DataTable from "@/components/DataTable";
import LoadError from "@/components/LoadError";
import SupportTickets from "@/components/SupportTickets";
import TableSkeleton from "@/components/TableSkeleton";
import { Card, PageHeader } from "@/components/ui";
import { adminGet } from "@/lib/adminApi";
import { count } from "@/lib/format";
import { countLast7Days, toTransactionRows, transactionColumns } from "@/lib/transactions";

// Seconds the hosting may let this page run: a little over the 60 in adminApi.js.
export const maxDuration = 65;

const CHART_TITLE = "Transactions, last 7 days";
const RECENT_TITLE = "Recent transactions";
const cardGrid = "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3";
const pulse = "animate-pulse bg-line motion-reduce:animate-none";

// The chart and the table both need the transactions. cache() makes them share
// one request each time the page is opened; it keeps nothing afterwards.
const getTransactions = cache(() => adminGet("/transactions"));

// Each section waits and fails on its own, so one error doesn't break the page.
export default function OverviewPage() {
  return (
    <>
      <PageHeader title="Welcome back" subtitle="Here is what is happening on Blink.">
        <Pressable>
          <Link
            href="/users#add-user"
            className="flex min-h-11 items-center rounded-full bg-ink px-5 font-semibold text-surface"
          >
            Add user
          </Link>
        </Pressable>
      </PageHeader>

      <Suspense fallback={<StatsLoading />}>
        <Stats />
      </Suspense>

      <div className="flex flex-wrap gap-4">
        <div className="grid min-w-0 flex-[999_1_500px] grid-cols-1">
          <Suspense fallback={<ChartLoading />}>
            <TransactionsChart />
          </Suspense>
        </div>
        <div className="grid min-w-0 flex-[1_1_260px] grid-cols-1">
          <SupportTickets small />
        </div>
      </div>

      <Suspense fallback={<TableSkeleton title={RECENT_TITLE} columns={transactionColumns} rows={3} />}>
        <RecentTransactions />
      </Suspense>
    </>
  );
}

async function Stats() {
  const { data } = await adminGet("/overview");
  const stats = data?.stats;
  if (!stats) return <LoadError title="Platform figures" what="the platform figures" />;

  const cards = [
    { label: "Transaction volume", value: stats.transactions?.totalVolume, format: "shortNaira", highlight: true },
    { label: "Commission earned", value: stats.transactions?.totalCommission, format: "shortNaira" },
    { label: "Total users", value: stats.users?.total, note: note(stats.users?.suspended, "suspended") },
    { label: "Transactions", value: stats.transactions?.totalCount },
    { label: "Active listings", value: stats.listings?.active, note: note(stats.listings?.sold, "sold") },
    { label: "Pending reports", value: stats.reports?.pending },
  ];

  return (
    <section aria-label="Platform figures" className={cardGrid}>
      {cards.map((card, index) => (
        <FadeUp key={card.label} delay={index * 0.06} className="grid">
          <HoverLift
            className={`rounded-[18px] p-5 ${card.highlight ? "bg-primary text-surface" : "bg-surface"}`}
          >
            {card.label}
            <div className="mt-4 text-[32px] font-bold">
              {Number.isFinite(card.value) ? (
                <CountUp value={card.value} format={card.format ?? "count"} />
              ) : (
                "—"
              )}
            </div>
            {card.note && <div className="mt-1 text-muted">{card.note}</div>}
          </HoverLift>
        </FadeUp>
      ))}
    </section>
  );
}

// "3 suspended", or nothing if the backend didn't send the number.
function note(number, word) {
  return Number.isFinite(number) ? `${count(number)} ${word}` : "";
}

async function TransactionsChart() {
  const { data } = await getTransactions();
  if (!Array.isArray(data?.transactions)) {
    return <LoadError title={CHART_TITLE} what="the chart" />;
  }

  const days = countLast7Days(data.transactions);
  const highest = Math.max(...days.map((item) => item.total));

  return (
    <Card title={CHART_TITLE}>
      <div
        role="img"
        aria-label={`Transactions per day, today last: ${days
          .map((item) => `${item.day} ${item.total}`)
          .join(", ")}`}
        className="grid grid-cols-7 gap-2 text-center text-xs text-muted sm:gap-5"
      >
        {days.map((item, index) => (
          <div key={item.day}>
            <div className="flex h-37.5 flex-col justify-end">
              <span className="mb-1 font-semibold text-ink">{count(item.total)}</span>
              {/* A day with none is a thin grey line. This also avoids dividing
                  by zero when all seven days are empty. */}
              {item.total === 0 ? (
                <div className="h-0.5 rounded-full bg-field" />
              ) : (
                <motion.div
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  transition={{ duration: 0.4, ease: "easeOut", delay: index * 0.015 }}
                  className={`min-h-1 rounded-lg ${item.total === highest ? "bg-primary" : "bg-ink"}`}
                  // 85% leaves room for the number above the tallest bar.
                  style={{ height: `${(item.total / highest) * 85}%`, originY: 1 }}
                />
              )}
            </div>
            <div className="mt-2">{item.day}</div>
          </div>
        ))}
      </div>
    </Card>
  );
}

async function RecentTransactions() {
  const { data } = await getTransactions();
  if (!Array.isArray(data?.transactions)) {
    return <LoadError title={RECENT_TITLE} what="the recent transactions" />;
  }

  return (
    <DataTable
      title={RECENT_TITLE}
      searchable
      emptyMessage="No transactions yet."
      rows={toTransactionRows(data.transactions).slice(0, 3)}
      columns={transactionColumns}
    />
  );
}

function StatsLoading() {
  return (
    <div className={cardGrid}>
      <p role="status" className="sr-only">Loading platform figures...</p>
      {[1, 2, 3, 4, 5, 6].map((card) => (
        <div key={card} aria-hidden="true" className="h-36 rounded-[18px] bg-surface p-5">
          <div className={`h-3.5 w-28 rounded-full ${pulse}`} />
          <div className={`mt-6 h-8 w-24 rounded-xl ${pulse}`} />
        </div>
      ))}
    </div>
  );
}

function ChartLoading() {
  return (
    <Card title={CHART_TITLE}>
      <p role="status" className="sr-only">Loading the chart...</p>
      <div aria-hidden="true" className={`h-43.5 rounded-xl ${pulse}`} />
    </Card>
  );
}
