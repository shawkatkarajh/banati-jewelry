import { randomUUID } from "node:crypto";
import { getAdminDict, getAdminLocale } from "@/lib/admin-i18n";
import { db } from "@/lib/db";
import ProductForm from "../ProductForm";

export default async function NewProductPage() {
  const locale = await getAdminLocale();
  const t = getAdminDict(locale);
  const categories = await db.category.findMany({ orderBy: { order: "asc" } });
  return (
    <ProductForm
      isNew
      t={t.form}
      categories={categories.map((c) => ({ id: c.id, title: locale === "ar" ? c.titleAr : c.titleEn }))}
      initial={{
        // The id is chosen now so photos can be uploaded into products/{id}/ before the first save
        id: randomUUID(),
        nameAr: "",
        nameEn: "",
        descriptionAr: "",
        descriptionEn: "",
        categoryId: "",
        karat: "K18",
        weightGrams: null,
        isNew: true,
        isFeatured: false,
        isPublished: true,
        images: [],
      }}
    />
  );
}
