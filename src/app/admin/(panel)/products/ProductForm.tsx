"use client";

import { DndContext, PointerSensor, TouchSensor, closestCenter, useSensor, useSensors, type DragEndEvent, KeyboardSensor } from "@dnd-kit/core";
import { SortableContext, arrayMove, rectSortingStrategy, sortableKeyboardCoordinates, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import type { AdminDict } from "@/lib/admin-i18n";
import { discardUpload, saveProduct, type SaveProductInput } from "../../actions";

type Img = { key: string; width: number; height: number; url: string };
type Uploading = { tempId: string; name: string };
type Category = { id: string; title: string };

export type ProductFormValues = Omit<SaveProductInput, "images"> & { images: Img[] };

export default function ProductForm({
  initial,
  categories,
  t,
  isNew,
}: {
  initial: ProductFormValues;
  categories: Category[];
  t: AdminDict["form"];
  isNew: boolean;
}) {
  const router = useRouter();
  const [values, setValues] = useState(initial);
  const [uploading, setUploading] = useState<Uploading[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, startSaving] = useTransition();
  const fileInput = useRef<HTMLInputElement>(null);

  const set = <K extends keyof ProductFormValues>(key: K, value: ProductFormValues[K]) => setValues((v) => ({ ...v, [key]: value }));

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    // On phones: press and hold briefly to drag, so normal scrolling still works
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setErrors((e) => ({ ...e, images: "" }));
    await Promise.all(
      [...files].map(async (file) => {
        const tempId = crypto.randomUUID();
        setUploading((u) => [...u, { tempId, name: file.name }]);
        try {
          const body = new FormData();
          body.append("file", file);
          body.append("productId", values.id);
          const res = await fetch("/api/admin/images", { method: "POST", body });
          const json = await res.json();
          if (!res.ok) throw new Error(json.error || "upload");
          setValues((v) => ({ ...v, images: [...v.images, { key: json.key, width: json.width, height: json.height, url: json.url }] }));
        } catch (err) {
          const code = err instanceof Error ? err.message : "upload";
          setErrors((e) => ({ ...e, images: t.errors[code as keyof typeof t.errors] ?? t.errors.upload }));
        } finally {
          setUploading((u) => u.filter((x) => x.tempId !== tempId));
        }
      }),
    );
    if (fileInput.current) fileInput.current.value = "";
  }

  function removeImage(key: string) {
    set("images", values.images.filter((i) => i.key !== key));
    // A photo that was never saved with the piece is deleted from storage right away
    void discardUpload(values.id, key);
  }

  function move(index: number, delta: number) {
    const to = index + delta;
    if (to < 0 || to >= values.images.length) return;
    set("images", arrayMove(values.images, index, to));
  }

  function onDragEnd({ active, over }: DragEndEvent) {
    if (!over || active.id === over.id) return;
    const from = values.images.findIndex((i) => i.key === active.id);
    const to = values.images.findIndex((i) => i.key === over.id);
    set("images", arrayMove(values.images, from, to));
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!values.nameAr.trim()) next.nameAr = t.errors.required;
    if (!values.nameEn.trim()) next.nameEn = t.errors.required;
    if (!values.categoryId) next.categoryId = t.errors.required;
    if (!values.images.length) next.images = t.errors.photos;
    setErrors(next);
    if (Object.keys(next).length) return;

    startSaving(async () => {
      setFormError(null);
      const res = await saveProduct({ ...values, images: values.images.map(({ key, width, height }) => ({ key, width, height })) });
      if (res.ok) {
        router.push("/admin/products");
        router.refresh();
      } else {
        setFormError(t.errors.save);
        if (res.fields) setErrors(Object.fromEntries(res.fields.map((f) => [f, t.errors.required])));
      }
    });
  }

  const input =
    "h-12 w-full rounded-2xl border border-gold/30 bg-white/80 px-4 text-base outline-none focus:border-gold focus:ring-2 focus:ring-gold/30";

  return (
    <form onSubmit={onSubmit} className="mx-auto max-w-2xl space-y-6 pb-24">
      <h1 className="font-heading text-3xl">{isNew ? t.newTitle : t.editTitle}</h1>

      {/* Photos */}
      <section className="rounded-3xl border border-gold/20 bg-white/70 p-4 shadow-soft">
        <h2 className="font-medium">{t.photos}</h2>
        <p className="mt-1 text-xs text-charcoal-soft">{t.photosHint}</p>
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
          <SortableContext items={values.images.map((i) => i.key)} strategy={rectSortingStrategy}>
            <ul className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
              {values.images.map((img, i) => (
                <SortablePhoto
                  key={img.key}
                  img={img}
                  index={i}
                  last={i === values.images.length - 1}
                  t={t}
                  onRemove={() => removeImage(img.key)}
                  onMove={(d) => move(i, d)}
                />
              ))}
              {uploading.map((u) => (
                <li key={u.tempId} className="flex aspect-[4/5] items-center justify-center rounded-2xl bg-cream-dark text-xs text-charcoal-soft">
                  <span className="animate-pulse">{t.uploading}</span>
                </li>
              ))}
              <li>
                <label className="flex aspect-[4/5] cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed border-gold/50 text-sm text-gold-dark hover:bg-gold-light/30">
                  <span className="text-3xl leading-none">+</span>
                  {t.addPhotos}
                  <input
                    ref={fileInput}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif"
                    multiple
                    className="sr-only"
                    onChange={(e) => onFiles(e.target.files)}
                  />
                </label>
              </li>
            </ul>
          </SortableContext>
        </DndContext>
        {errors.images && <p className="mt-2 text-sm text-rose-dark">{errors.images}</p>}
      </section>

      {/* Names & descriptions */}
      <section className="space-y-4 rounded-3xl border border-gold/20 bg-white/70 p-4 shadow-soft">
        <Field label={t.nameAr} error={errors.nameAr}>
          <input dir="rtl" lang="ar" className={input} value={values.nameAr} onChange={(e) => set("nameAr", e.target.value)} />
        </Field>
        <Field label={t.nameEn} error={errors.nameEn}>
          <input dir="ltr" lang="en" className={input} value={values.nameEn} onChange={(e) => set("nameEn", e.target.value)} />
        </Field>
        <Field label={t.descriptionAr}>
          <textarea dir="rtl" lang="ar" rows={3} className={`${input} h-auto py-3`} value={values.descriptionAr ?? ""} onChange={(e) => set("descriptionAr", e.target.value)} />
        </Field>
        <Field label={t.descriptionEn}>
          <textarea dir="ltr" lang="en" rows={3} className={`${input} h-auto py-3`} value={values.descriptionEn ?? ""} onChange={(e) => set("descriptionEn", e.target.value)} />
        </Field>
      </section>

      {/* Details */}
      <section className="space-y-4 rounded-3xl border border-gold/20 bg-white/70 p-4 shadow-soft">
        <Field label={t.category} error={errors.categoryId}>
          <select className={input} value={values.categoryId} onChange={(e) => set("categoryId", e.target.value)}>
            <option value="">—</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
        </Field>
        <Field label={t.karat}>
          <div className="grid grid-cols-3 gap-2" role="radiogroup">
            {(["K18", "K21", "K24"] as const).map((k) => (
              <button
                key={k}
                type="button"
                role="radio"
                aria-checked={values.karat === k}
                onClick={() => set("karat", k)}
                className={`h-12 rounded-2xl border text-base font-medium ${values.karat === k ? "border-charcoal bg-charcoal text-cream" : "border-gold/30 bg-white/80"}`}
                dir="ltr"
              >
                {k.slice(1)}K
              </button>
            ))}
          </div>
        </Field>
        <Field label={t.weight}>
          <input
            type="number"
            inputMode="decimal"
            step="0.01"
            min="0"
            dir="ltr"
            className={input}
            value={values.weightGrams ?? ""}
            onChange={(e) => set("weightGrams", e.target.value === "" ? null : Number(e.target.value))}
          />
        </Field>
        <div className="divide-y divide-gold/15">
          <Toggle label={t.isPublished} checked={values.isPublished} onChange={(v) => set("isPublished", v)} />
          <Toggle label={t.isNew} checked={values.isNew} onChange={(v) => set("isNew", v)} />
          <Toggle label={t.isFeatured} checked={values.isFeatured} onChange={(v) => set("isFeatured", v)} />
        </div>
      </section>

      {formError && <p role="alert" className="rounded-2xl bg-rose-light px-4 py-3 text-sm text-rose-dark">{formError}</p>}

      {/* Sticky save bar, above the phone's bottom tab bar */}
      <div className="fixed inset-x-0 bottom-[60px] z-20 border-t border-gold/20 bg-cream/95 p-3 backdrop-blur md:static md:border-0 md:bg-transparent md:p-0">
        <div className="mx-auto flex max-w-2xl gap-2">
          <Link href="/admin/products" className="btn btn-outline h-12 flex-1 md:flex-none">
            {t.cancel}
          </Link>
          <button type="submit" disabled={saving || uploading.length > 0} className="btn btn-dark h-12 flex-[2] disabled:opacity-60 md:flex-none md:px-10">
            {saving ? t.saving : t.save}
          </button>
        </div>
      </div>
    </form>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      {children}
      {error && <span className="mt-1 block text-sm text-rose-dark">{error}</span>}
    </label>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex min-h-[56px] cursor-pointer items-center justify-between gap-4">
      <span className="text-base">{label}</span>
      <span className="relative inline-flex">
        <input type="checkbox" className="peer sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
        <span className="h-8 w-14 rounded-full bg-charcoal/20 transition-colors peer-checked:bg-emerald-500 peer-focus-visible:ring-2 peer-focus-visible:ring-gold" />
        <span className="absolute start-1 top-1 h-6 w-6 rounded-full bg-white shadow transition-transform peer-checked:translate-x-6 rtl:peer-checked:-translate-x-6" />
      </span>
    </label>
  );
}

function SortablePhoto({
  img,
  index,
  last,
  t,
  onRemove,
  onMove,
}: {
  img: Img;
  index: number;
  last: boolean;
  t: AdminDict["form"];
  onRemove: () => void;
  onMove: (delta: number) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: img.key });
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`relative aspect-[4/5] touch-manipulation overflow-hidden rounded-2xl bg-cream-dark ${isDragging ? "z-10 shadow-lift ring-2 ring-gold" : ""}`}
    >
      <div {...attributes} {...listeners} className="absolute inset-0 cursor-grab active:cursor-grabbing">
        <Image src={img.url} alt="" fill sizes="160px" className="object-cover" draggable={false} />
      </div>
      {index === 0 && <span className="absolute start-1.5 top-1.5 rounded-full bg-charcoal/80 px-2 py-0.5 text-[0.65rem] text-cream">1</span>}
      <button
        type="button"
        onClick={onRemove}
        aria-label={t.removePhoto}
        className="absolute end-1.5 top-1.5 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-lg leading-none text-rose-dark shadow"
      >
        ×
      </button>
      <div className="absolute inset-x-1.5 bottom-1.5 flex justify-between">
        <button type="button" onClick={() => onMove(-1)} disabled={index === 0} aria-label={t.moveUp} className="h-8 w-8 rounded-full bg-white/90 text-sm shadow disabled:opacity-30">
          <span className="rtl:hidden">←</span>
          <span className="hidden rtl:inline">→</span>
        </button>
        <button type="button" onClick={() => onMove(1)} disabled={last} aria-label={t.moveDown} className="h-8 w-8 rounded-full bg-white/90 text-sm shadow disabled:opacity-30">
          <span className="rtl:hidden">→</span>
          <span className="hidden rtl:inline">←</span>
        </button>
      </div>
    </li>
  );
}
