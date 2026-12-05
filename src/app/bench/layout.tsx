import { RailFrame } from "@/components/frames";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { requireUser } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function BenchLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const unread = await prisma.notification.count({ where: { userId: user.id, read: false } });
  const items = [
    { href: "/bench", label: "Desk" },
    { href: "/bench/low", label: "At or below" },
    { href: "/bench/skus", label: "SKUs" },
    { href: "/bench/moves", label: "Ledger" },
    { href: "/bench/suggestions", label: "Slips" },
    { href: "/bench/receive", label: "Receive" },
    { href: "/bench/suppliers", label: "Yards" },
    ...(can(user, "jobs.process") ? [{ href: "/bench/scan", label: "Scan" }] : []),
    { href: "/bench/notifications", label: "Notices" },
    { href: "/bench/profile", label: "Profile" },
    ...(user.role === "ADMIN" || user.role === "STAFF" ? [{ href: "/admin", label: "Mill office" }] : []),
  ];
  return (
    <RailFrame title="Stock desk" kicker="North shed" user={user} unread={unread} items={items}>
      {children}
    </RailFrame>
  );
}
