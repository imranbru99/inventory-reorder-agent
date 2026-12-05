import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";
import { saveUserAction } from "@/server/admin-actions";
import { QueryFlash, Field, PageHeader } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";
import { inputClass, panelClass } from "@/components/styles";

export default async function NewUserPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const actor = await requirePermission("users.write");
  const roles = await prisma.role.findMany({ orderBy: { name: "asc" } });
  const choices = actor.role === "ADMIN" ? roles : roles.filter((role) => role.name !== "ADMIN");
  return (
    <div>
      <QueryFlash searchParams={searchParams} />
      <PageHeader eyebrow="New account" title="Add a user" lede="Choose a role. Staff cannot create an admin." />
      <form action={saveUserAction} className={`${panelClass} grid gap-4`}>
        <Field label="Name"><input className={inputClass} name="name" required /></Field>
        <Field label="Email"><input className={inputClass} name="email" type="email" required /></Field>
        <Field label="Phone"><input className={inputClass} name="phone" /></Field>
        <Field label="Password"><input className={inputClass} name="password" type="password" required /></Field>
        <Field label="Role">
          <select className={inputClass} name="roleId" required defaultValue={choices.find((role) => role.name === "USER")?.id}>
            {choices.map((role) => (
              <option key={role.id} value={role.id}>{role.name}</option>
            ))}
          </select>
        </Field>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="active" value="yes" defaultChecked /> Active</label>
        <SubmitButton label="Create user" />
      </form>
    </div>
  );
}
