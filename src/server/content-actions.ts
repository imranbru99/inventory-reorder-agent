"use server";

import { Prisma } from "@prisma/client";
import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";
import { checkedYes, parseBounded, parseMediaPath, parseSlug, parseWhole, textValue } from "@/lib/validators";

function uniqueConflict(error: unknown) {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
}

export async function savePostAction(formData: FormData) {
  const actor = await requirePermission("blog.write");
  const id = textValue(formData.get("id"));
  const title = parseBounded(textValue(formData.get("title")), 3, 140);
  const slug = parseSlug(textValue(formData.get("slug")));
  const excerpt = parseBounded(textValue(formData.get("excerpt")), 10, 280);
  const content = parseBounded(textValue(formData.get("content")), 20, 20000);
  const authorName = parseBounded(textValue(formData.get("authorName")), 2, 80);
  const published = formData.get("published") === "yes";
  const back = id ? `/admin/blog/${id}` : "/admin/blog/new";
  if (!title) redirect(`${back}?error=title`);
  if (!slug) redirect(`${back}?error=slug`);
  if (!excerpt) redirect(`${back}?error=excerpt`);
  if (!content) redirect(`${back}?error=content`);
  if (!authorName) redirect(`${back}?error=name`);
  try {
    if (id) {
      const existing = await prisma.blogPost.findUnique({ where: { id } });
      if (!existing) redirect("/admin/blog?error=missing");
      await prisma.blogPost.update({
        where: { id },
        data: { title, slug, excerpt, content, authorName, published },
      });
      await writeAudit(actor.id, "blog.update", "BlogPost", id, `${slug} saved.`);
      redirect(`/admin/blog/${id}?notice=post-saved`);
    }
    const created = await prisma.blogPost.create({
      data: { title, slug, excerpt, content, authorName, published },
    });
    await writeAudit(actor.id, "blog.create", "BlogPost", created.id, `${slug} created.`);
    redirect(`/admin/blog/${created.id}?notice=post-saved`);
  } catch (error) {
    if (uniqueConflict(error)) redirect(`${back}?error=slug-taken`);
    throw error;
  }
}

export async function deletePostAction(formData: FormData) {
  const actor = await requirePermission("blog.write");
  const id = textValue(formData.get("id"));
  if (!checkedYes(formData, "confirm")) redirect(`/admin/blog/${id}?error=confirm-delete`);
  const post = await prisma.blogPost.findUnique({ where: { id } });
  if (!post) redirect("/admin/blog?error=missing");
  await prisma.blogPost.delete({ where: { id } });
  await writeAudit(actor.id, "blog.delete", "BlogPost", id, `${post.slug} deleted.`);
  redirect("/admin/blog?notice=post-deleted");
}

export async function saveTestimonialAction(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = textValue(formData.get("id"));
  const name = parseBounded(textValue(formData.get("name")), 2, 80);
  const role = parseBounded(textValue(formData.get("role")), 2, 80);
  const quote = parseBounded(textValue(formData.get("quote")), 10, 400);
  const sortOrder = parseWhole(textValue(formData.get("sortOrder") || "0"), 0, 999);
  const published = formData.get("published") === "yes";
  if (!name) redirect("/admin/testimonials?error=name");
  if (!role) redirect("/admin/testimonials?error=fields");
  if (!quote) redirect("/admin/testimonials?error=quote");
  if (sortOrder == null) redirect("/admin/testimonials?error=sort-order");
  if (id) {
    await prisma.testimonial.update({ where: { id }, data: { name, role, quote, sortOrder, published } });
    await writeAudit(actor.id, "testimonial.update", "Testimonial", id, `${name} quote saved.`);
  } else {
    const created = await prisma.testimonial.create({ data: { name, role, quote, sortOrder, published } });
    await writeAudit(actor.id, "testimonial.create", "Testimonial", created.id, `${name} quote added.`);
  }
  redirect("/admin/testimonials?notice=content-saved");
}

export async function deleteTestimonialAction(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = textValue(formData.get("id"));
  if (!checkedYes(formData, "confirm")) redirect("/admin/testimonials?error=confirm-delete");
  await prisma.testimonial.delete({ where: { id } });
  await writeAudit(actor.id, "testimonial.delete", "Testimonial", id, "Quote removed.");
  redirect("/admin/testimonials?notice=content-deleted");
}

export async function savePlanAction(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = textValue(formData.get("id"));
  const name = parseBounded(textValue(formData.get("name")), 2, 40);
  const price = parseBounded(textValue(formData.get("price")), 1, 20);
  const period = parseBounded(textValue(formData.get("period")), 2, 20);
  const description = parseBounded(textValue(formData.get("description")), 10, 240);
  const features = parseBounded(textValue(formData.get("features")), 3, 2000);
  const sortOrder = parseWhole(textValue(formData.get("sortOrder") || "0"), 0, 999);
  const highlighted = formData.get("highlighted") === "yes";
  if (!name || !price || !period || !description) redirect("/admin/pricing?error=fields");
  if (!features) redirect("/admin/pricing?error=features");
  if (sortOrder == null) redirect("/admin/pricing?error=sort-order");
  const data = { name, price, period, description, features, sortOrder, highlighted };
  if (id) {
    await prisma.pricingPlan.update({ where: { id }, data });
    await writeAudit(actor.id, "plan.update", "PricingPlan", id, `${name} plan saved.`);
  } else {
    const created = await prisma.pricingPlan.create({ data });
    await writeAudit(actor.id, "plan.create", "PricingPlan", created.id, `${name} plan added.`);
  }
  redirect("/admin/pricing?notice=content-saved");
}

export async function deletePlanAction(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = textValue(formData.get("id"));
  if (!checkedYes(formData, "confirm")) redirect("/admin/pricing?error=confirm-delete");
  await prisma.pricingPlan.delete({ where: { id } });
  await writeAudit(actor.id, "plan.delete", "PricingPlan", id, "Plan removed.");
  redirect("/admin/pricing?notice=content-deleted");
}

export async function saveMediaAction(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = textValue(formData.get("id"));
  const name = parseBounded(textValue(formData.get("name")), 2, 80);
  const path = parseMediaPath(textValue(formData.get("path")));
  const mime = parseBounded(textValue(formData.get("mime")), 3, 80);
  const note = textValue(formData.get("note"));
  if (!name || !mime) redirect("/admin/media?error=media");
  if (!path) redirect("/admin/media?error=path");
  if (note.length > 400) redirect("/admin/media?error=note");
  const data = { name, path, mime, note };
  if (id) {
    await prisma.mediaAsset.update({ where: { id }, data });
    await writeAudit(actor.id, "media.update", "MediaAsset", id, `${name} saved.`);
  } else {
    const created = await prisma.mediaAsset.create({ data });
    await writeAudit(actor.id, "media.create", "MediaAsset", created.id, `${name} registered.`);
  }
  redirect("/admin/media?notice=content-saved");
}

export async function deleteMediaAction(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = textValue(formData.get("id"));
  if (!checkedYes(formData, "confirm")) redirect("/admin/media?error=confirm-delete");
  await prisma.mediaAsset.delete({ where: { id } });
  await writeAudit(actor.id, "media.delete", "MediaAsset", id, "Media row removed.");
  redirect("/admin/media?notice=content-deleted");
}

export async function deleteMessageAction(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = textValue(formData.get("id"));
  if (!checkedYes(formData, "confirm")) redirect("/admin/messages?error=confirm-delete");
  await prisma.contactMessage.delete({ where: { id } });
  await writeAudit(actor.id, "message.delete", "ContactMessage", id, "Contact message removed.");
  redirect("/admin/messages?notice=message-deleted");
}
