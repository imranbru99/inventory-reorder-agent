import Link from "next/link";
import { listSkuRows } from "@/lib/queries";
import { can } from "@/lib/permissions";
import { requirePermission } from "@/server/session";
import { firstQuery } from "@/lib/validators";
import { QueryFlash, PageHeader } from "@/components/ui";
import { SearchStrip, SkuTable } from "@/components/stock-views";
import { btnPrimary } from "@/components/styles";

export default async function BenchSkusPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requirePermission("skus.read");
  const query = await searchParams;
  const q = firstQuery(query.q) ?? "";
  const rows = await listSkuRows({ q });
  return (
    <div>
      <QueryFlash searchParams={searchParams} />
      <PageHeader
        eyebrow="Stock codes"
        title="Every code on the bench"
        lede="On-hand is calculated from the ledger. The point and the reorder quantity live on the code."
        action={
          can(user, "skus.write") ? (
            <Link className={btnPrimary} href="/bench/skus/new">
              Add a code
            </Link>
          ) : null
        }
      />
      <SearchStrip action="/bench/skus" q={q} />
      <SkuTable rows={rows} base="/bench" />
    </div>
  );
}
