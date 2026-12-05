import Link from "next/link";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { labelOf } from "@/lib/constants";
import { requirePermission } from "@/server/session";
import { QueryFlash, PageHeader } from "@/components/ui";
import { btnPrimary, tableClass, tableWrap } from "@/components/styles";

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const actor = await requirePermission("users.read");
  const users = await prisma.user.findMany({ orderBy: { name: "asc" }, include: { role: true } });
  return (
    <div>
      <QueryFlash searchParams={searchParams} />
      <PageHeader
        eyebrow="People"
        title="Users"
        lede="Staff can edit reader and staff accounts. They cannot delete anyone, and they cannot change an admin."
        action={
          can(actor, "users.write") ? (
            <Link className={btnPrimary} href="/admin/users/new">
              Add a user
            </Link>
          ) : null
        }
      />
      <div className={tableWrap}>
        <table className={tableClass}>
          <thead className="bg-kraft-soft text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="px-3 py-3">Name</th>
              <th className="px-3 py-3">Email</th>
              <th className="px-3 py-3">Role</th>
              <th className="px-3 py-3">Active</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id} className="border-t border-line">
                <td className="px-3 py-3 font-semibold">
                  <Link href={`/admin/users/${user.id}`}>{user.name}</Link>
                </td>
                <td className="px-3 py-3">{user.email}</td>
                <td className="px-3 py-3">{labelOf(user.role.name)}</td>
                <td className="px-3 py-3">{user.active ? "Active" : "Inactive"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
