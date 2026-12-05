import Link from "next/link";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";
import { formatDay } from "@/lib/format";
import { QueryFlash, PageHeader } from "@/components/ui";
import { btnPrimary, tableClass, tableWrap } from "@/components/styles";

export default async function AdminBlogPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("blog.write");
  const posts = await prisma.blogPost.findMany({ orderBy: { updatedAt: "desc" } });
  return (
    <div>
      <QueryFlash searchParams={searchParams} />
      <PageHeader
        eyebrow="Journal"
        title="Notes"
        action={<Link className={btnPrimary} href="/admin/blog/new">New note</Link>}
      />
      <div className={tableWrap}>
        <table className={tableClass}>
          <thead className="bg-kraft-soft text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="px-3 py-3">Title</th>
              <th className="px-3 py-3">Slug</th>
              <th className="px-3 py-3">State</th>
              <th className="px-3 py-3">Updated</th>
            </tr>
          </thead>
          <tbody>
            {posts.map((post) => (
              <tr key={post.id} className="border-t border-line">
                <td className="px-3 py-3 font-semibold"><Link href={`/admin/blog/${post.id}`}>{post.title}</Link></td>
                <td className="px-3 py-3">{post.slug}</td>
                <td className="px-3 py-3">{post.published ? "Published" : "Draft"}</td>
                <td className="px-3 py-3">{formatDay(post.updatedAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
