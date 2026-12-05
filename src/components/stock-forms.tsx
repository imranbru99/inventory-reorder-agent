import { MOVE_REASONS, labelOf } from "@/lib/constants";
import { deleteSkuAction, postMoveAction, saveSkuAction, saveSupplierAction } from "@/server/stock-actions";
import { SubmitButton } from "@/components/submit-button";
import { inputClass, panelClass } from "@/components/styles";
import { CheckLabel, Field } from "@/components/ui";

type SupplierOption = { id: string; name: string; code: string };

export function SkuForm({
  actionPath,
  suppliers,
  sku,
}: {
  actionPath: string;
  suppliers: SupplierOption[];
  sku?: {
    id: string;
    code: string;
    name: string;
    description: string;
    unit: string;
    reorderPoint: number;
    reorderQty: number;
    supplierId: string;
    active: boolean;
  };
}) {
  return (
    <form action={saveSkuAction} className={`${panelClass} grid gap-4`}>
      {sku ? <input type="hidden" name="id" value={sku.id} /> : null}
      <input type="hidden" name="returnTo" value={actionPath} />
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Code" hint="Letters, numbers, and hyphens. Stored in uppercase.">
          <input className={inputClass} name="code" required defaultValue={sku?.code} placeholder="RB-KRAFT-12" />
        </Field>
        <Field label="Name">
          <input className={inputClass} name="name" required defaultValue={sku?.name} />
        </Field>
        <Field label="Unit">
          <input className={inputClass} name="unit" required defaultValue={sku?.unit ?? "each"} />
        </Field>
        <Field label="Supplier yard">
          <select className={inputClass} name="supplierId" required defaultValue={sku?.supplierId ?? ""}>
            <option value="">Choose a yard</option>
            {suppliers.map((supplier) => (
              <option key={supplier.id} value={supplier.id}>
                {supplier.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Reorder point" hint="The scan includes this code when on-hand is at or below this number.">
          <input className={inputClass} name="reorderPoint" type="number" min={0} step={1} required defaultValue={sku?.reorderPoint ?? 0} />
        </Field>
        <Field label="Reorder quantity" hint="The suggestion uses this quantity. It is not added to on-hand by itself.">
          <input className={inputClass} name="reorderQty" type="number" min={1} step={1} required defaultValue={sku?.reorderQty ?? 1} />
        </Field>
      </div>
      <Field label="Description">
        <textarea className={`${inputClass} min-h-28 py-2`} name="description" defaultValue={sku?.description ?? ""} />
      </Field>
      <CheckLabel name="active" label="Active. Inactive codes are skipped by the reorder scan." />
      {sku?.active !== false ? <input type="hidden" name="activeDefault" value="1" /> : null}
      {sku ? (
        sku.active ? <input type="hidden" name="_keep" value="1" /> : null
      ) : (
        <input type="hidden" name="active" value="yes" />
      )}
      <div className="flex flex-wrap gap-3">
        <SubmitButton label={sku ? "Save stock code" : "Add stock code"} />
      </div>
      {sku ? (
        <p className="text-sm text-muted">Saving this form does not change on-hand. Post a ledger line or confirm a receipt for that.</p>
      ) : null}
    </form>
  );
}

export function ActiveField({ active }: { active: boolean }) {
  return (
    <label className="flex items-center gap-2 text-sm font-semibold">
      <input type="checkbox" name="active" value="yes" defaultChecked={active} />
      Active
    </label>
  );
}

export function SkuEditor({
  returnTo,
  suppliers,
  sku,
}: {
  returnTo: string;
  suppliers: SupplierOption[];
  sku: {
    id: string;
    code: string;
    name: string;
    description: string;
    unit: string;
    reorderPoint: number;
    reorderQty: number;
    supplierId: string;
    active: boolean;
  };
}) {
  return (
    <form action={saveSkuAction} className={`${panelClass} grid gap-4`}>
      <input type="hidden" name="id" value={sku.id} />
      <input type="hidden" name="returnTo" value={returnTo} />
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Code">
          <input className={inputClass} name="code" required defaultValue={sku.code} />
        </Field>
        <Field label="Name">
          <input className={inputClass} name="name" required defaultValue={sku.name} />
        </Field>
        <Field label="Unit">
          <input className={inputClass} name="unit" required defaultValue={sku.unit} />
        </Field>
        <Field label="Supplier yard">
          <select className={inputClass} name="supplierId" required defaultValue={sku.supplierId}>
            {suppliers.map((supplier) => (
              <option key={supplier.id} value={supplier.id}>
                {supplier.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Reorder point">
          <input className={inputClass} name="reorderPoint" type="number" min={0} step={1} required defaultValue={sku.reorderPoint} />
        </Field>
        <Field label="Reorder quantity">
          <input className={inputClass} name="reorderQty" type="number" min={1} step={1} required defaultValue={sku.reorderQty} />
        </Field>
      </div>
      <Field label="Description">
        <textarea className={`${inputClass} min-h-28 py-2`} name="description" defaultValue={sku.description} />
      </Field>
      <ActiveField active={sku.active} />
      <SubmitButton label="Save stock code" />
    </form>
  );
}

export function NewSkuForm({ returnTo, suppliers }: { returnTo: string; suppliers: SupplierOption[] }) {
  return (
    <form action={saveSkuAction} className={`${panelClass} grid gap-4`}>
      <input type="hidden" name="returnTo" value={returnTo} />
      <input type="hidden" name="active" value="yes" />
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Code">
          <input className={inputClass} name="code" required placeholder="RB-NEW-01" />
        </Field>
        <Field label="Name">
          <input className={inputClass} name="name" required />
        </Field>
        <Field label="Unit">
          <input className={inputClass} name="unit" required defaultValue="each" />
        </Field>
        <Field label="Supplier yard">
          <select className={inputClass} name="supplierId" required defaultValue="">
            <option value="">Choose a yard</option>
            {suppliers.map((supplier) => (
              <option key={supplier.id} value={supplier.id}>
                {supplier.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Reorder point">
          <input className={inputClass} name="reorderPoint" type="number" min={0} step={1} required defaultValue={0} />
        </Field>
        <Field label="Reorder quantity">
          <input className={inputClass} name="reorderQty" type="number" min={1} step={1} required defaultValue={1} />
        </Field>
      </div>
      <Field label="Description">
        <textarea className={`${inputClass} min-h-28 py-2`} name="description" />
      </Field>
      <SubmitButton label="Add stock code" />
    </form>
  );
}

export function DeleteSkuForm({ id, returnTo }: { id: string; returnTo: string }) {
  return (
    <form action={deleteSkuAction} className={`${panelClass} grid gap-3`}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="returnTo" value={returnTo} />
      <h2 className="font-display text-2xl">Delete unused code</h2>
      <p className="text-sm text-muted">This is refused once a ledger line exists. Retire the code instead when history should stay.</p>
      <CheckLabel name="confirm" label="I confirm this code has no ledger history worth keeping." />
      <SubmitButton label="Delete stock code" tone="danger" />
    </form>
  );
}

export function MoveForm({
  returnTo,
  skus,
  presetSkuId,
}: {
  returnTo: string;
  skus: { id: string; code: string; name: string }[];
  presetSkuId?: string;
}) {
  return (
    <form action={postMoveAction} className={`${panelClass} grid gap-4`}>
      <input type="hidden" name="returnTo" value={returnTo} />
      <Field label="Stock code">
        <select className={inputClass} name="skuId" required defaultValue={presetSkuId ?? ""}>
          <option value="">Choose a code</option>
          {skus.map((sku) => (
            <option key={sku.id} value={sku.id}>
              {sku.code} — {sku.name}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Reason" hint="Confirmed suggestion receipts are not posted here. Use Receive on the slip.">
        <select className={inputClass} name="reason" required defaultValue="adjust">
          {MOVE_REASONS.map((reason) => (
            <option key={reason} value={reason}>
              {labelOf(reason)}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Quantity change" hint="Use a negative number to take units off the shelf. Zero is refused.">
        <input className={inputClass} name="qtyDelta" type="number" step={1} required />
      </Field>
      <Field label="Note">
        <textarea className={`${inputClass} min-h-24 py-2`} name="note" />
      </Field>
      <SubmitButton label="Post ledger line" />
    </form>
  );
}

export function SupplierForm({
  returnTo,
  supplier,
}: {
  returnTo: string;
  supplier?: {
    id: string;
    code: string;
    name: string;
    email: string;
    phone: string;
    leadDays: number;
    notes: string;
    active: boolean;
  };
}) {
  return (
    <form action={saveSupplierAction} className={`${panelClass} grid gap-4`}>
      {supplier ? <input type="hidden" name="id" value={supplier.id} /> : <input type="hidden" name="active" value="yes" />}
      <input type="hidden" name="returnTo" value={returnTo} />
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Code">
          <input className={inputClass} name="code" required defaultValue={supplier?.code} />
        </Field>
        <Field label="Name">
          <input className={inputClass} name="name" required defaultValue={supplier?.name} />
        </Field>
        <Field label="Email">
          <input className={inputClass} name="email" type="email" defaultValue={supplier?.email} />
        </Field>
        <Field label="Phone">
          <input className={inputClass} name="phone" defaultValue={supplier?.phone} />
        </Field>
        <Field label="Lead time in days" hint="Shown on the yard. The scan does not wait for it.">
          <input className={inputClass} name="leadDays" type="number" min={0} max={365} step={1} defaultValue={supplier?.leadDays ?? 0} />
        </Field>
      </div>
      <Field label="Notes">
        <textarea className={`${inputClass} min-h-24 py-2`} name="notes" defaultValue={supplier?.notes ?? ""} />
      </Field>
      {supplier ? <ActiveField active={supplier.active} /> : null}
      <SubmitButton label={supplier ? "Save yard" : "Add yard"} />
    </form>
  );
}
