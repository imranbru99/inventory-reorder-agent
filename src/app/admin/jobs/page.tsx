import { prisma } from "@/lib/db";
import { reorderEnabled } from "@/lib/settings";
import { can } from "@/lib/permissions";
import { requirePermission } from "@/server/session";
import { formatWhen } from "@/lib/format";
import { processJobsAction, queueScanFromOfficeAction } from "@/server/admin-actions";
import { QueryFlash, PageHeader, StatusBadge } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";
import { panelClass, tableClass, tableWrap } from "@/components/styles";

export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const actor = await requirePermission("jobs.read");
  const [jobs, flag] = await Promise.all([
    prisma.job.findMany({ orderBy: { createdAt: "desc" }, take: 40, include: { createdBy: { select: { name: true } } } }),
    reorderEnabled(),
  ]);
  return (
    <div>
      <QueryFlash searchParams={searchParams} />
      <PageHeader
        eyebrow="Queue"
        title="Jobs"
        lede={`REORDER_SCAN is the reorder job. The flag reorderEnabled is ${flag ? "on" : "off"}. A completed scan drafts slips and does not change on-hand.`}
      />
      {can(actor, "jobs.process") ? (
        <div className="mb-4 flex flex-wrap gap-3">
          <form action={queueScanFromOfficeAction}>
            <SubmitButton label="Queue REORDER_SCAN" tone="kraft" />
          </form>
          <form action={processJobsAction}>
            <SubmitButton label="Process due jobs" />
          </form>
        </div>
      ) : null}
      <div className={tableWrap}>
        <table className={tableClass}>
          <thead className="bg-kraft-soft text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="px-3 py-3">When</th>
              <th className="px-3 py-3">Type</th>
              <th className="px-3 py-3">Status</th>
              <th className="px-3 py-3">By</th>
              <th className="px-3 py-3">Result</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <tr key={job.id} className="border-t border-line align-top">
                <td className="px-3 py-3 whitespace-nowrap">{formatWhen(job.createdAt)}</td>
                <td className="px-3 py-3">{job.type}</td>
                <td className="px-3 py-3"><StatusBadge value={job.status} /></td>
                <td className="px-3 py-3">{job.createdBy?.name ?? "—"}</td>
                <td className="px-3 py-3 text-muted">{job.result || job.lastError || "Waiting."}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className={`${panelClass} mt-4 text-sm`}>You can also run <code>npm run jobs</code> from the project folder. Do not leave a server running after a build check.</p>
    </div>
  );
}
