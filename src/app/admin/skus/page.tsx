import Link from "next/link";
import { listSkuRows } from "@/lib/queries";
import { can } from "@/lib/permissions";
import { requirePermission } from "@/server/session";
import { firstQuery } from "@/lib/validators";
import { QueryFlash, PageHeader } from "@/components/ui";
import { SearchStrip, SkuTable } from "@/components/stock-views";
import { btnGhost, btnPrimary } from "@/components/styles";

export default async function AdminSkusPage({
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
        eyebrow="Office register"
        title="Stock codes"
        lede="Edit points and quantities here. On-hand still comes only from the ledger."
        action={
          <div className="flex gap-2">
            {can(user, "export.skus") ? (
              <a className={btnGhost} href="/api/skus/export">
                CSV
              </a>
            ) : null}
            {can(user, "skus.write") ? (
              <Link className={btnPrimary} href="/admin/skus/new">
                Add a code
              </Link>
            ) : null}
          </div>
        }
      />
      <SearchStrip action="/admin/skus" q={q} />
      <SkuTable rows={rows} base="/admin" />
    </div>
  );
}
