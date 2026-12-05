import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";
import { QueryFlash, PageHeader } from "@/components/ui";
import { NewSkuForm } from "@/components/stock-forms";

export default async function NewSkuPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("skus.write");
  const suppliers = await prisma.supplier.findMany({ where: { active: true }, orderBy: { name: "asc" } });
  return (
    <div>
      <QueryFlash searchParams={searchParams} />
      <PageHeader
        eyebrow="New code"
        title="Add a stock code"
        lede="This saves the point and the reorder quantity. On-hand stays at zero until you post an opening count."
      />
      <NewSkuForm returnTo="/bench/skus" suppliers={suppliers} />
    </div>
  );
}
