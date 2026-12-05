"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function NavLinks({
  items,
  tone,
}: {
  items: { href: string; label: string }[];
  tone: "mast" | "rail";
}) {
  const path = usePathname();
  return (
    <nav className={tone === "mast" ? "flex flex-wrap items-center gap-x-4 gap-y-2" : "grid gap-1"} aria-label="Primary">
      {items.map((item) => {
        const exact = item.href === "/bench" || item.href === "/admin" || item.href === "/";
        const active = exact ? path === item.href : path === item.href || path.startsWith(`${item.href}/`);
        const className =
          tone === "mast"
            ? `text-sm font-semibold ${active ? "text-kraft" : "text-white/90 hover:text-white"}`
            : `rounded-xl px-3 py-2 text-sm font-semibold ${active ? "bg-white/15 text-kraft" : "text-white/90 hover:bg-white/10"}`;
        return (
          <Link key={item.href} href={item.href} className={className} aria-current={active ? "page" : undefined}>
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
