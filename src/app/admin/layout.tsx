import { RailFrame } from "@/components/frames";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { requireOffice } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireOffice();
  const unread = await prisma.notification.count({ where: { userId: user.id, read: false } });
  const items = [
    { href: "/admin", label: "Office" },
    { href: "/admin/charts", label: "Charts" },
    { href: "/bench", label: "Stock desk" },
    ...(can(user, "skus.read") ? [{ href: "/admin/skus", label: "SKUs" }] : []),
    ...(can(user, "suppliers.read") ? [{ href: "/admin/suppliers", label: "Yards" }] : []),
    ...(can(user, "suggestions.read") ? [{ href: "/admin/suggestions", label: "Slips" }] : []),
    ...(can(user, "skus.read") ? [{ href: "/admin/moves", label: "Ledger" }] : []),
    ...(can(user, "users.read") ? [{ href: "/admin/users", label: "Users" }] : []),
    { href: "/admin/roles", label: "Roles" },
    ...(can(user, "jobs.read") || can(user, "jobs.process") ? [{ href: "/admin/jobs", label: "Jobs" }] : []),
    ...(can(user, "audit.read") ? [{ href: "/admin/audit", label: "Audit" }] : []),
    ...(can(user, "settings.write") ? [{ href: "/admin/settings", label: "Settings" }] : []),
    ...(can(user, "blog.write") ? [{ href: "/admin/blog", label: "Journal" }] : []),
    ...(can(user, "notifications.read") ? [{ href: "/admin/notifications", label: "Notices" }] : []),
    ...(can(user, "messages.read") ? [{ href: "/admin/messages", label: "Messages" }] : []),
    ...(can(user, "content.write") ? [{ href: "/admin/media", label: "Media" }] : []),
    ...(can(user, "content.write") ? [{ href: "/admin/testimonials", label: "Quotes" }] : []),
    ...(can(user, "content.write") ? [{ href: "/admin/pricing", label: "Plans" }] : []),
  ];
  return (
    <RailFrame title="Mill office" kicker="Admin" user={user} unread={unread} items={items}>
      {children}
    </RailFrame>
  );
}
