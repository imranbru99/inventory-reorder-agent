import { publicBrand, reorderEnabled } from "@/lib/settings";
import { requirePermission } from "@/server/session";
import { saveSettingsAction } from "@/server/admin-actions";
import { QueryFlash, Field, PageHeader } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";
import { inputClass, panelClass } from "@/components/styles";

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("settings.write");
  const [brand, flag] = await Promise.all([publicBrand(), reorderEnabled()]);
  return (
    <div>
      <QueryFlash searchParams={searchParams} />
      <PageHeader
        eyebrow="Settings"
        title="Bench settings"
        lede="reorderEnabled controls whether a scan drafts purchase suggestions. Turning it off does not change on-hand."
      />
      <form action={saveSettingsAction} className={`${panelClass} grid gap-4`}>
        <Field label="Company name">
          <input className={inputClass} name="companyName" required defaultValue={brand.companyName} />
        </Field>
        <Field label="Support email">
          <input className={inputClass} name="supportEmail" type="email" required defaultValue={brand.supportEmail} />
        </Field>
        <Field label="Bench name">
          <input className={inputClass} name="benchName" required defaultValue={brand.benchName} />
        </Field>
        <Field label="Office address">
          <input className={inputClass} name="officeAddress" required defaultValue={brand.officeAddress} />
        </Field>
        <Field label="Reorder scan">
          <select className={inputClass} name="reorderEnabled" defaultValue={flag ? "true" : "false"}>
            <option value="true">On — draft suggestions for codes at or below the point</option>
            <option value="false">Off — complete the job without drafting</option>
          </select>
        </Field>
        <SubmitButton label="Save settings" />
      </form>
    </div>
  );
}
