import { listSuggestions } from "@/lib/queries";
import { can } from "@/lib/permissions";
import { requirePermission } from "@/server/session";
import { QueryFlash, PageHeader, EmptyState } from "@/components/ui";
import { PurchaseSlip } from "@/components/stock-views";

export default async function ReceivePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requirePermission("suggestions.read");
  const rows = await listSuggestions();
  const open = rows.filter((row) => row.status === "suggested" || row.status === "ordered");
  return (
    <div className="grid gap-4">
      <QueryFlash searchParams={searchParams} />
      <PageHeader
        eyebrow="Receiving"
        title="Confirm goods on the bench"
        lede="Each open slip can be received. The quantity is added to on-hand only when the confirmation box is ticked."
      />
      {open.length === 0 ? <EmptyState title="Nothing to receive" body="Run a reorder scan or mark a draft when a code sits at or below its point." /> : null}
      {open.map((slip) => (
        <PurchaseSlip
          key={slip.id}
          base="/bench"
          canAct={can(user, "suggestions.write")}
          returnTo="/bench/receive"
          slip={slip}
        />
      ))}
    </div>
  );
}
