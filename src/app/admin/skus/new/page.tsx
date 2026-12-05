import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";
import { QueryFlash, PageHeader } from "@/components/ui";
import { NewSkuForm } from "@/components/stock-forms";

export default async function AdminNewSkuPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("skus.write");
  const suppliers = await prisma.supplier.findMany({ where: { active: true }, orderBy: { name: "asc" } });
  return (
    <div>
      <QueryFlash searchParams={searchParams} />
      <PageHeader eyebrow="New code" title="Add a stock code" lede="On-hand starts at zero. Post an opening count on the ledger after you save." />
      <NewSkuForm returnTo="/admin/skus" suppliers={suppliers} />
    </div>
  );
}
