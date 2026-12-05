import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { BUILTIN_ROLES } from "@/lib/constants";
import { requireOffice } from "@/server/session";
import { deleteRoleAction, saveRoleAction } from "@/server/admin-actions";
import { QueryFlash, CheckLabel, Field, PageHeader } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";
import { inputClass, panelClass } from "@/components/styles";

export default async function RoleDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const actor = await requireOffice();
  const { id } = await params;
  const role = await prisma.role.findUnique({
    where: { id },
    include: { permissions: true, _count: { select: { users: true } } },
  });
  if (!role) notFound();
  const permissions = await prisma.permission.findMany({ orderBy: { key: "asc" } });
  const held = new Set(role.permissions.map((row) => row.permissionId));
  const editable = can(actor, "roles.write");
  const builtin = (BUILTIN_ROLES as readonly string[]).includes(role.name);
  return (
    <div className="grid gap-6">
      <QueryFlash searchParams={searchParams} />
      <PageHeader eyebrow={`${role._count.users} people`} title={role.name} lede={role.description} />
      {editable ? (
        <form action={saveRoleAction} className={`${panelClass} grid gap-4`}>
          <input type="hidden" name="id" value={role.id} />
          <Field label="Description">
            <input className={inputClass} name="description" required defaultValue={role.description} />
          </Field>
          <fieldset className="grid gap-2">
            <legend className="text-sm font-semibold">Permissions</legend>
            {permissions.map((permission) => (
              <label key={permission.id} className="flex items-start gap-2 text-sm">
                <input type="checkbox" name="permission" value={permission.key} defaultChecked={held.has(permission.id)} />
                <span>
                  <span className="font-semibold">{permission.name}</span>
                  <span className="block text-muted">{permission.description}</span>
                </span>
              </label>
            ))}
          </fieldset>
          <p className="text-sm text-muted">The admin role must keep user deletion and role editing. Staff accounts do not receive those two.</p>
          <SubmitButton label="Save role" />
        </form>
      ) : (
        <div className={panelClass}>
          <p className="text-sm">You can read this role. Changing permissions is limited to admins.</p>
          <ul className="mt-3 grid gap-1 text-sm">
            {permissions.filter((permission) => held.has(permission.id)).map((permission) => (
              <li key={permission.id}>{permission.name}</li>
            ))}
          </ul>
        </div>
      )}
      {editable && !builtin ? (
        <form action={deleteRoleAction} className={`${panelClass} grid gap-3`}>
          <input type="hidden" name="id" value={role.id} />
          <h2 className="font-display text-2xl">Delete role</h2>
          <p className="text-sm text-muted">Built-in roles stay. A custom role can be removed when nobody is assigned to it.</p>
          <CheckLabel name="confirm" label="I confirm this custom role should be removed." />
          <SubmitButton label="Delete role" tone="danger" />
        </form>
      ) : null}
    </div>
  );
}
