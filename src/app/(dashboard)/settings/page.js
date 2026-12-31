import { Suspense } from "react";
import LoadError from "@/components/LoadError";
import SettingsForm from "@/components/SettingsForm";
import { Card, PageHeader } from "@/components/ui";
import { adminGet } from "@/lib/adminApi";
import { lagosDate } from "@/lib/format";

export const metadata = { title: "Settings" };

// Seconds the hosting may let this page run: a little over the 60 in adminApi.js.
export const maxDuration = 65;

const TITLE = "Platform settings";

export default function SettingsPage() {
  return (
    <>
      <PageHeader title="Settings" subtitle="Options for the whole platform." />
      <Suspense fallback={<Loading />}>
        <PlatformSettings />
      </Suspense>
    </>
  );
}

async function PlatformSettings() {
  const { data } = await adminGet("/settings");
  const settings = data?.settings;
  if (!settings || typeof settings !== "object" || Array.isArray(settings)) {
    return <LoadError title={TITLE} what="the settings" />;
  }

  // The form runs in the browser, so pass on only these three settings.
  return (
    <Card>
      <SettingsForm
        updated={lagosDate(settings.updatedAt)}
        settings={{
          commissionRate: numberOrNull(settings.commissionRate),
          minimumPayout: twoDecimals(numberOrNull(settings.minimumPayout)),
          maintenanceMode:
            typeof settings.maintenanceMode === "boolean" ? settings.maintenanceMode : null,
        }}
      />
    </Card>
  );
}

function numberOrNull(value) {
  return Number.isFinite(value) ? value : null;
}

// Money shows at most 2 decimal places. The commission rate is shown exactly.
function twoDecimals(value) {
  return value === null ? null : Number(value.toFixed(2));
}

function Loading() {
  return (
    <Card>
      <p role="status" className="sr-only">Loading settings...</p>
      <div aria-hidden="true">
        {[1, 2, 3, 4].map((row) => (
          <div key={row} className="flex flex-col gap-3 border-b border-line py-5 first:pt-1 last:border-0 last:pb-0 desk:flex-row desk:justify-between">
            <div className="h-11 w-60 animate-pulse rounded-xl bg-line motion-reduce:animate-none" />
            <div className="h-11 w-full animate-pulse rounded-xl bg-line motion-reduce:animate-none desk:w-70" />
          </div>
        ))}
      </div>
    </Card>
  );
}
