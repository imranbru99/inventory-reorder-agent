import Link from "next/link";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { requireOffice } from "@/server/session";
import { createRoleAction } from "@/server/admin-actions";
import { QueryFlash, Field, PageHeader } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";
import { inputClass, panelClass, tableClass, tableWrap } from "@/components/styles";

export default async function RolesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const actor = await requireOffice();
  const roles = await prisma.role.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { users: true, permissions: true } } },
  });
  return (
    <div className="grid gap-6">
      <QueryFlash searchParams={searchParams} />
      <PageHeader
        eyebrow="Roles"
        title="Who may do what"
        lede="Admin, staff, and reader ship with the bench. Staff cannot open the permission editor. Admins can, and they can add a custom role."
      />
      <div className={tableWrap}>
        <table className={tableClass}>
          <thead className="bg-kraft-soft text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="px-3 py-3">Role</th>
              <th className="px-3 py-3">People</th>
              <th className="px-3 py-3">Permissions</th>
            </tr>
          </thead>
          <tbody>
            {roles.map((role) => (
              <tr key={role.id} className="border-t border-line">
                <td className="px-3 py-3 font-semibold">
                  <Link href={`/admin/roles/${role.id}`}>{role.name}</Link>
                  <span className="block text-xs font-normal text-muted">{role.description}</span>
                </td>
                <td className="px-3 py-3">{role._count.users}</td>
                <td className="px-3 py-3">{role._count.permissions}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {can(actor, "roles.write") ? (
        <form action={createRoleAction} className={`${panelClass} grid gap-4`}>
          <h2 className="font-display text-2xl">New role</h2>
          <Field label="Name" hint="Uppercase letters, numbers, and underscores. Admin, staff, and reader already exist.">
            <input className={inputClass} name="name" required placeholder="BUYER" />
          </Field>
          <Field label="Description">
            <input className={inputClass} name="description" required />
          </Field>
          <SubmitButton label="Create role" tone="kraft" />
        </form>
      ) : (
        <p className="text-sm text-muted">Role editing is limited to admins. You can read the list.</p>
      )}
    </div>
  );
}
