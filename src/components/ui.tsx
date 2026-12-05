import Link from "next/link";
import { flashError, flashNotice, jobSummary } from "@/lib/flash";
import { labelOf } from "@/lib/constants";
import { firstQuery } from "@/lib/validators";
import { btnGhost, panelClass } from "@/components/styles";

const badgeTone: Record<string, string> = {
  suggested: "border-kraft text-kraft-deep",
  ordered: "border-forest-solid text-forest",
  received: "border-ok text-ok",
  dismissed: "border-line text-muted",
  pending: "border-kraft text-kraft-deep",
  processing: "border-forest-solid text-forest",
  completed: "border-ok text-ok",
  failed: "border-bad text-bad",
  below: "border-bad text-bad",
  at: "border-kraft text-kraft-deep",
  above: "border-ok text-ok",
};

export function StatusBadge({ value }: { value: string }) {
  return (
    <span className={`inline-flex rounded-full border bg-kraft-soft px-2.5 py-1 text-xs font-semibold ${badgeTone[value] ?? "border-line text-ink"}`}>
      {labelOf(value)}
    </span>
  );
}

export function Flash({
  error,
  notice,
  processed,
  completed,
  failed,
}: {
  error?: string;
  notice?: string;
  processed?: string;
  completed?: string;
  failed?: string;
}) {
  const errorText = flashError(error);
  const noticeText = flashNotice(notice);
  const jobs = jobSummary(processed, completed, failed);
  if (!errorText && !noticeText && !jobs) return null;
  return (
    <div className="mb-4 grid gap-2">
      {errorText ? (
        <p role="alert" className="rounded-2xl border border-bad/40 bg-paper px-4 py-3 text-sm text-bad">
          {errorText}
        </p>
      ) : null}
      {noticeText ? (
        <p role="status" className="rounded-2xl border border-ok/40 bg-paper px-4 py-3 text-sm text-ok">
          {noticeText}
        </p>
      ) : null}
      {jobs ? <p className="rounded-2xl border border-line bg-paper px-4 py-3 text-sm">{jobs}</p> : null}
    </div>
  );
}

export async function QueryFlash({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = await searchParams;
  return (
    <Flash
      error={firstQuery(query.error)}
      notice={firstQuery(query.notice)}
      processed={firstQuery(query.processed)}
      completed={firstQuery(query.completed)}
      failed={firstQuery(query.failed)}
    />
  );
}

export function PageHeader({
  eyebrow,
  title,
  lede,
  action,
}: {
  eyebrow?: string;
  title: string;
  lede?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow ? <p className="text-xs font-semibold uppercase tracking-[0.18em] text-kraft-deep">{eyebrow}</p> : null}
        <h1 className="mt-1 font-display text-4xl leading-tight text-ink">{title}</h1>
        {lede ? <p className="mt-2 max-w-3xl text-base leading-relaxed text-muted">{lede}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="grid gap-1 text-sm">
      <span className="font-semibold text-ink">{label}</span>
      {children}
      {hint ? <span className="text-muted">{hint}</span> : null}
    </label>
  );
}

export function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className={`${panelClass} text-sm`}>
      <h2 className="font-display text-2xl">{title}</h2>
      <p className="mt-2 text-muted">{body}</p>
    </div>
  );
}

export function Meter({
  label,
  value,
  max,
  detail,
  tone = "forest",
}: {
  label: string;
  value: number;
  max: number;
  detail?: string;
  tone?: "forest" | "kraft" | "bad";
}) {
  const pct = max <= 0 ? 0 : Math.max(4, Math.min(100, Math.round((value / max) * 100)));
  const bar = tone === "bad" ? "bg-bad" : tone === "kraft" ? "bg-kraft" : "bg-forest-solid";
  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
        <span className="font-semibold">{label}</span>
        <span className="text-muted">{detail ?? value}</span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-kraft-soft">
        <div className={`h-full ${bar}`} style={{ width: `${value === 0 ? 0 : pct}%` }} />
      </div>
    </div>
  );
}

export function Pager({ page, pages, href }: { page: number; pages: number; href: (page: number) => string }) {
  if (pages <= 1) return null;
  return (
    <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
      {page > 1 ? (
        <Link className={btnGhost} href={href(page - 1)}>
          Previous
        </Link>
      ) : null}
      <span className="text-muted">
        Page {page} of {pages}
      </span>
      {page < pages ? (
        <Link className={btnGhost} href={href(page + 1)}>
          Next
        </Link>
      ) : null}
    </div>
  );
}

export function CheckLabel({ name, label }: { name: string; label: string }) {
  return (
    <label className="flex items-start gap-2 text-sm">
      <input className="mt-1" type="checkbox" name={name} value="yes" />
      <span>{label}</span>
    </label>
  );
}
