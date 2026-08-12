import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Asesmen Informatika",
  description: "Komunikasi Informatika, Keterampilan Generik, dan Metakognitif — Platform asesmen digital untuk siswa SMA",
  keywords: ["informatika", "asesmen", "keterampilan generik", "PLB", "SMA"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
