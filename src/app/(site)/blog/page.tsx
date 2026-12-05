import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatDay } from "@/lib/format";

export const metadata: Metadata = { title: "Journal" };

export default async function BlogPage() {
  const posts = await prisma.blogPost.findMany({ where: { published: true }, orderBy: { publishedAt: "desc" } });
  return (
    <div className="mx-auto max-w-3xl px-4 py-14">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-kraft-deep">Journal</p>
      <h1 className="mt-2 font-display text-5xl">Notes from the shed.</h1>
      <p className="mt-3 text-muted">How the ledger, the scan, and the confirmation box are meant to be used.</p>
      <div className="mt-8 grid gap-4">
        {posts.map((post) => (
          <article key={post.id} className="ticket">
            <p className="text-sm text-muted">
              {formatDay(post.publishedAt)} · {post.authorName}
            </p>
            <h2 className="mt-1 font-display text-3xl">
              <Link href={`/blog/${post.slug}`}>{post.title}</Link>
            </h2>
            <p className="mt-2 text-muted">{post.excerpt}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
