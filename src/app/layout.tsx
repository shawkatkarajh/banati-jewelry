// The real layout (with <html lang dir>) is src/app/[locale]/layout.tsx,
// so Arabic pages are rendered right-to-left from the first byte.
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
