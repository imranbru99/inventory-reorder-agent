import { notifyAction, passwordAction, profileAction } from "@/server/account-actions";
import { requireUser } from "@/server/session";
import { QueryFlash, Field, PageHeader } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";
import { inputClass, panelClass } from "@/components/styles";

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  return (
    <div className="grid gap-6">
      <QueryFlash searchParams={searchParams} />
      <PageHeader eyebrow={user.role} title="Your profile" lede={`${user.email} · permissions follow the role, not this form.`} />
      <form action={profileAction} className={`${panelClass} grid gap-4`}>
        <Field label="Name">
          <input className={inputClass} name="name" required defaultValue={user.name} />
        </Field>
        <Field label="Phone">
          <input className={inputClass} name="phone" defaultValue={user.phone} />
        </Field>
        <Field label="Address">
          <input className={inputClass} name="address" defaultValue={user.address} />
        </Field>
        <SubmitButton label="Save profile" />
      </form>
      <form action={notifyAction} className={`${panelClass} grid gap-3`}>
        <h2 className="font-display text-2xl">Reorder notices</h2>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="notifyOnReorder" value="yes" defaultChecked={user.notifyOnReorder} />
          Tell me when a scan drafts purchase suggestions.
        </label>
        <SubmitButton label="Save preference" tone="kraft" />
      </form>
      <form action={passwordAction} className={`${panelClass} grid gap-4`}>
        <h2 className="font-display text-2xl">Password</h2>
        <Field label="Current password">
          <input className={inputClass} name="current" type="password" required autoComplete="current-password" />
        </Field>
        <Field label="New password">
          <input className={inputClass} name="password" type="password" required autoComplete="new-password" />
        </Field>
        <Field label="Confirm new password">
          <input className={inputClass} name="confirm" type="password" required autoComplete="new-password" />
        </Field>
        <SubmitButton label="Change password" />
      </form>
    </div>
  );
}
