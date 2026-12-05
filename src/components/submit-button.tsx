"use client";

import { useFormStatus } from "react-dom";
import { btnDanger, btnKraft, btnPrimary } from "@/components/styles";

export function SubmitButton({
  label,
  pendingLabel = "Saving…",
  tone = "primary",
}: {
  label: string;
  pendingLabel?: string;
  tone?: "primary" | "kraft" | "danger";
}) {
  const { pending } = useFormStatus();
  const toneClass = tone === "danger" ? btnDanger : tone === "kraft" ? btnKraft : btnPrimary;
  return (
    <button type="submit" className={toneClass} disabled={pending}>
      {pending ? pendingLabel : label}
    </button>
  );
}
