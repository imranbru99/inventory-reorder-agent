import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";
import { formatWhen } from "@/lib/format";
import { PageHeader } from "@/components/ui";
import { tableClass, tableWrap } from "@/components/styles";

export default async function AdminNotificationsPage() {
  await requirePermission("notifications.read");
  const rows = await prisma.notification.findMany({
    orderBy: { createdAt: "desc" },
    take: 80,
    include: { user: { select: { name: true, email: true } } },
  });
  return (
    <div>
      <PageHeader eyebrow="Notices" title="All notifications" lede="Each person marks their own notices read from the desk. This list is the office copy." />
      <div className={tableWrap}>
        <table className={tableClass}>
          <thead className="bg-kraft-soft text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="px-3 py-3">When</th>
              <th className="px-3 py-3">Person</th>
              <th className="px-3 py-3">Title</th>
              <th className="px-3 py-3">Read</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-t border-line align-top">
                <td className="px-3 py-3">{formatWhen(row.createdAt)}</td>
                <td className="px-3 py-3">{row.user.name}</td>
                <td className="px-3 py-3">
                  <span className="font-semibold">{row.title}</span>
                  <span className="block text-muted">{row.body}</span>
                </td>
                <td className="px-3 py-3">{row.read ? "Yes" : "No"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
