import Link from "next/link";
import { logoutAction } from "@/server/auth-actions";
import { NavLinks } from "@/components/nav-links";
import { ThemeToggle } from "@/components/theme-toggle";
import { btnGhost, btnKraft } from "@/components/styles";
import type { SessionUser } from "@/lib/types";

const PUBLIC_LINKS = [
  { href: "/method", label: "Method" },
  { href: "/handbook", label: "Handbook" },
  { href: "/features", label: "Features" },
  { href: "/pricing", label: "Pricing" },
  { href: "/blog", label: "Journal" },
  { href: "/contact", label: "Contact" },
];

export function Mark({ light = false }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-3">
      <span className={light ? "stamp" : "stamp border-[#14532d] text-[#14532d]"}>RB</span>
      <span>
        <span className={`block font-display text-2xl leading-none ${light ? "text-white" : "text-ink"}`}>Restock Bench</span>
        <span className={`text-[0.68rem] uppercase tracking-[0.22em] ${light ? "text-kraft" : "text-kraft-deep"}`}>Stock ledger</span>
      </span>
    </span>
  );
}

export function SiteFrame({ children, user }: { children: React.ReactNode; user: SessionUser | null }) {
  return (
    <div className="min-h-screen">
      <header className="mast">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4">
          <Link href="/" aria-label="Restock Bench home">
            <Mark light />
          </Link>
          <NavLinks items={PUBLIC_LINKS} tone="mast" />
          <div className="flex items-center gap-2">
            <ThemeToggle />
            {user ? (
              <Link className={btnKraft} href={user.role === "ADMIN" ? "/admin" : "/bench"}>
                Open the bench
              </Link>
            ) : (
              <Link className={btnKraft} href="/login">
                Sign in
              </Link>
            )}
          </div>
        </div>
        <div className="kraft-rule" />
      </header>
      <main id="main">{children}</main>
      <footer className="mt-16 border-t border-line bg-paper">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-3">
          <div>
            <Mark />
            <p className="mt-3 text-sm leading-relaxed text-muted">
              A stock desk for codes, reorder points, and purchase suggestions. On-hand moves only when a person confirms a receipt. There is no storefront checkout.
            </p>
          </div>
          <div className="text-sm">
            <p className="font-semibold">On the site</p>
            <ul className="mt-2 grid gap-1 text-muted">
              <li><Link href="/about">About</Link></li>
              <li><Link href="/yards">Yards</Link></li>
              <li><Link href="/faq">Questions</Link></li>
              <li><Link href="/privacy">Privacy</Link></li>
              <li><Link href="/terms">Terms</Link></li>
              <li><Link href="/register">Request a reader account</Link></li>
            </ul>
          </div>
          <div className="text-sm">
            <p className="font-semibold">Maintainer</p>
            <p className="mt-2 text-muted">Imran Ahmed</p>
            <p><a href="mailto:me@imrandev.bd">me@imrandev.bd</a></p>
            <p><a href="https://github.com/imranbru99">github.com/imranbru99</a></p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export function RailFrame({
  title,
  kicker,
  user,
  unread,
  items,
  children,
}: {
  title: string;
  kicker: string;
  user: SessionUser;
  unread: number;
  items: { href: string; label: string }[];
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen md:grid md:grid-cols-[16.5rem_1fr]">
      <aside className="mast md:min-h-screen">
        <div className="px-4 py-5">
          <Link href="/">
            <Mark light />
          </Link>
          <p className="mt-4 text-xs font-semibold uppercase tracking-[0.18em] text-kraft">{kicker}</p>
          <div className="mt-3">
            <NavLinks items={items} tone="rail" />
          </div>
        </div>
      </aside>
      <div>
        <div className="kraft-rule" />
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-paper px-4 py-3 md:px-8">
          <div>
            <p className="font-display text-2xl leading-none">{title}</p>
            <p className="text-sm text-muted">
              {user.name} · {user.role === "USER" ? "Reader" : user.role === "STAFF" ? "Staff" : user.role === "ADMIN" ? "Admin" : user.role}
              {unread > 0 ? ` · ${unread} unread` : ""}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <ThemeToggle />
            <Link className={btnGhost} href="/bench/notifications">
              Notices
            </Link>
            <form action={logoutAction}>
              <button className={btnGhost} type="submit">
                Sign out
              </button>
            </form>
          </div>
        </div>
        <main id="main" className="px-4 py-6 md:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
