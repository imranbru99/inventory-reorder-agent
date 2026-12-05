import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.APP_URL || "http://localhost:3000";
  const staticRoutes = ["", "/about", "/features", "/pricing", "/blog", "/contact", "/login", "/register", "/privacy", "/terms", "/method", "/handbook", "/yards", "/faq"].map(
    (path) => ({ url: `${base}${path || "/"}`, changeFrequency: "weekly" as const, priority: path === "" ? 1 : 0.6 }),
  );
  let posts: { slug: string; updatedAt: Date }[] = [];
  try {
    posts = await prisma.blogPost.findMany({ where: { published: true }, select: { slug: true, updatedAt: true } });
  } catch {
    posts = [];
  }
  return [
    ...staticRoutes,
    ...posts.map((post) => ({
      url: `${base}/blog/${post.slug}`,
      lastModified: post.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
  ];
}
