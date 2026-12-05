import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";
import { firstQuery } from "@/lib/validators";
import { QueryFlash, PageHeader } from "@/components/ui";
import { MoveForm } from "@/components/stock-forms";

export default async function NewMovePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("moves.write");
  const query = await searchParams;
  const preset = firstQuery(query.sku) ?? "";
  const skus = await prisma.sku.findMany({ orderBy: { code: "asc" }, select: { id: true, code: true, name: true } });
  return (
    <div>
      <QueryFlash searchParams={searchParams} />
      <PageHeader
        eyebrow="New line"
        title="Post a stock move"
        lede="Use this for opening counts, recounts, damage, returns, and adjustments. To receive a suggestion, use the slip and tick the confirmation."
      />
      <MoveForm returnTo="/bench/moves" skus={skus} presetSkuId={preset} />
    </div>
  );
}
