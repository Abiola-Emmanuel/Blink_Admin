import SampleForm from "@/components/SampleForm";
import { Card, PageHeader } from "@/components/ui";
import { settings } from "@/data/sample";

export const metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <>
      <PageHeader title="Settings" subtitle="Options for the whole platform. These are samples." />
      <Card title="Platform settings">
        <SampleForm
          submitLabel="Save changes"
          fields={[
            { name: "platformName", label: "Platform name", defaultValue: settings.platformName },
            {
              name: "supportEmail",
              label: "Support email",
              type: "email",
              defaultValue: settings.supportEmail,
            },
            {
              name: "transactionFee",
              label: "Transaction fee (%)",
              type: "number",
              step: "0.1",
              min: "0",
              defaultValue: settings.transactionFee,
            },
            {
              name: "maintenanceMode",
              label: "Maintenance mode",
              type: "checkbox",
              defaultValue: settings.maintenanceMode,
            },
          ]}
        />
      </Card>
    </>
  );
}
