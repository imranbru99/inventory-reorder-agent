import { prisma } from "@/lib/db";
import { reorderEnabled } from "@/lib/settings";
import { requirePermission } from "@/server/session";
import { formatWhen } from "@/lib/format";
import { processJobsAction } from "@/server/admin-actions";
import { queueScanAction } from "@/server/stock-actions";
import { QueryFlash, PageHeader } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";
import { panelClass } from "@/components/styles";

export default async function ScanPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("jobs.process");
  const [flag, jobs] = await Promise.all([
    reorderEnabled(),
    prisma.job.findMany({ where: { type: "REORDER_SCAN" }, orderBy: { createdAt: "desc" }, take: 8 }),
  ]);
  return (
    <div>
      <QueryFlash searchParams={searchParams} />
      <PageHeader
        eyebrow="REORDER_SCAN"
        title="Run the reorder scan"
        lede="The job drafts a purchase suggestion for each active code at or below its point that does not already have an open slip. It never changes on-hand."
      />
      <div className={`${panelClass} mb-4`}>
        <p className="font-semibold">reorderEnabled is {flag ? "on" : "off"}.</p>
        <p className="mt-2 text-sm text-muted">
          When the flag is off, processing the job completes it, writes an audit line, and drafts nothing. Change the flag in mill office settings.
        </p>
      </div>
      <div className="flex flex-wrap gap-3">
        <form action={queueScanAction}>
          <input type="hidden" name="returnTo" value="/bench/scan" />
          <SubmitButton label="Queue a scan" tone="kraft" />
        </form>
        <form action={processJobsAction}>
          <input type="hidden" name="returnTo" value="/bench/scan" />
          <SubmitButton label="Process due jobs" />
        </form>
      </div>
      <h2 className="mb-3 mt-8 font-display text-3xl">Recent scans</h2>
      <ul className="grid gap-3">
        {jobs.map((job) => (
          <li key={job.id} className={panelClass}>
            <p className="text-sm font-semibold">
              {job.status} · {formatWhen(job.createdAt)} · attempts {job.attempts}
            </p>
            <p className="mt-1 text-sm text-muted">{job.result || job.lastError || "Waiting to run."}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
