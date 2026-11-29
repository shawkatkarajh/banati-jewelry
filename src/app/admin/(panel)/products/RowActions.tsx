"use client";

import Link from "next/link";
import { useTransition } from "react";
import type { AdminDict } from "@/lib/admin-i18n";
import { deleteProduct, setPublished } from "../../actions";

export default function RowActions({
  id,
  published,
  t,
  compact = false,
}: {
  id: string;
  published: boolean;
  t: AdminDict["products"];
  compact?: boolean;
}) {
  const [pending, start] = useTransition();
  const btn = compact
    ? "rounded-full px-2.5 py-1 text-xs"
    : "flex h-11 flex-1 items-center justify-center rounded-full text-sm";

  return (
    <div className={`${compact ? "flex justify-end gap-1" : "mt-3 flex gap-2"} ${pending ? "pointer-events-none opacity-50" : ""}`}>
      <Link href={`/admin/products/${id}`} className={`${btn} border border-gold/40 hover:border-gold`}>
        {t.edit}
      </Link>
      <button type="button" onClick={() => start(() => setPublished(id, !published))} className={`${btn} border border-gold/40 hover:border-gold`}>
        {published ? t.hide : t.show}
      </button>
      <button
        type="button"
        onClick={() => {
          if (window.confirm(t.confirmDelete)) start(() => deleteProduct(id));
        }}
        className={`${btn} border border-rose/50 text-rose-dark hover:bg-rose-light`}
      >
        {t.delete}
      </button>
    </div>
  );
}
