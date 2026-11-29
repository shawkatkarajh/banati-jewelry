import { Aref_Ruqaa, Mrs_Saint_Delafield } from "next/font/google";

/** Handwritten founder signature: Latin script */
export const signatureLatin = Mrs_Saint_Delafield({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

/** Handwritten founder signature: Arabic Ruqaa calligraphy */
export const signatureArabic = Aref_Ruqaa({
  weight: ["400", "700"],
  subsets: ["arabic"],
  display: "swap",
});
