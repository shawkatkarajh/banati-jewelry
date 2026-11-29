import { notFound } from "next/navigation";
import { getAdminDict, getAdminLocale } from "@/lib/admin-i18n";
import { db } from "@/lib/db";
import { imagePath } from "@/lib/images";
import ProductForm from "../ProductForm";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const locale = await getAdminLocale();
  const t = getAdminDict(locale);
  const [product, categories] = await Promise.all([
    db.product.findUnique({ where: { id }, include: { images: { orderBy: { order: "asc" } } } }),
    db.category.findMany({ orderBy: { order: "asc" } }),
  ]);
  if (!product) notFound();

  return (
    <ProductForm
      isNew={false}
      t={t.form}
      categories={categories.map((c) => ({ id: c.id, title: locale === "ar" ? c.titleAr : c.titleEn }))}
      initial={{
        id: product.id,
        nameAr: product.nameAr,
        nameEn: product.nameEn,
        descriptionAr: product.descriptionAr ?? "",
        descriptionEn: product.descriptionEn ?? "",
        categoryId: product.categoryId,
        karat: product.karat,
        weightGrams: product.weightGrams,
        isNew: product.isNew,
        isFeatured: product.isFeatured,
        isPublished: product.isPublished,
        images: product.images.map((i) => ({ key: i.blobKey, width: i.width, height: i.height, url: imagePath(i.blobKey) })),
      }}
    />
  );
}
