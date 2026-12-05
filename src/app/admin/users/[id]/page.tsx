import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { requirePermission } from "@/server/session";
import { deleteUserAction, saveUserAction } from "@/server/admin-actions";
import { QueryFlash, CheckLabel, Field, PageHeader } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";
import { inputClass, panelClass } from "@/components/styles";

export default async function UserDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const actor = await requirePermission("users.read");
  const { id } = await params;
  const user = await prisma.user.findUnique({ where: { id }, include: { role: true } });
  if (!user) notFound();
  const roles = await prisma.role.findMany({ orderBy: { name: "asc" } });
  const choices = actor.role === "ADMIN" ? roles : roles.filter((role) => role.name !== "ADMIN");
  const locked = actor.role !== "ADMIN" && user.role.name === "ADMIN";
  return (
    <div className="grid gap-6">
      <QueryFlash searchParams={searchParams} />
      <PageHeader eyebrow={user.role.name} title={user.name} lede={user.email} />
      {locked ? <p className="text-sm text-muted">Staff cannot edit an admin account.</p> : null}
      {can(actor, "users.write") && !locked ? (
        <form action={saveUserAction} className={`${panelClass} grid gap-4`}>
          <input type="hidden" name="id" value={user.id} />
          <Field label="Name"><input className={inputClass} name="name" required defaultValue={user.name} /></Field>
          <Field label="Email"><input className={inputClass} name="email" type="email" required defaultValue={user.email} /></Field>
          <Field label="Phone"><input className={inputClass} name="phone" defaultValue={user.phone} /></Field>
          <Field label="New password" hint="Leave blank to keep the current password.">
            <input className={inputClass} name="password" type="password" autoComplete="new-password" />
          </Field>
          <Field label="Role">
            <select className={inputClass} name="roleId" defaultValue={user.roleId}>
              {choices.map((role) => (
                <option key={role.id} value={role.id}>{role.name}</option>
              ))}
            </select>
          </Field>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="active" value="yes" defaultChecked={user.active} /> Active
          </label>
          <SubmitButton label="Save user" />
        </form>
      ) : null}
      {can(actor, "users.delete") ? (
        <form action={deleteUserAction} className={`${panelClass} grid gap-3`}>
          <input type="hidden" name="id" value={user.id} />
          <h2 className="font-display text-2xl">Delete user</h2>
          <p className="text-sm text-muted">Admins only. You cannot delete yourself or the last active admin.</p>
          <CheckLabel name="confirm" label="I confirm this account should be removed." />
          <SubmitButton label="Delete user" tone="danger" />
        </form>
      ) : (
        <p className="text-sm text-muted">Deleting users is limited to admins.</p>
      )}
    </div>
  );
}
