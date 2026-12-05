import { SiteFrame } from "@/components/frames";
import { getSessionUser } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  return <SiteFrame user={user}>{children}</SiteFrame>;
}
