import "./globals.css";
import { getDictionary } from "@/lib/i18n";

export default function NotFound() {
  const ar = getDictionary("ar");
  const en = getDictionary("en");
  return (
    <html lang="ar" dir="rtl">
      <body className="flex min-h-screen items-center justify-center bg-cream p-6 text-center">
        <div>
          <p className="text-6xl text-gold">404</p>
          <h1 className="mt-4 text-2xl">{ar.notFound.title}</h1>
          <p className="mt-1 text-charcoal-soft" lang="en" dir="ltr">
            {en.notFound.title}
          </p>
          <div className="mt-8 flex justify-center gap-3">
            <a href="/ar" className="btn btn-dark">
              {ar.notFound.back}
            </a>
            <a href="/en" className="btn btn-outline" lang="en">
              {en.notFound.back}
            </a>
          </div>
        </div>
      </body>
    </html>
  );
}
