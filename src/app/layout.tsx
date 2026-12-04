import type { Metadata } from "next";
import { Manrope, Unbounded } from "next/font/google";
import "./globals.css";

const unbounded = Unbounded({
  variable: "--font-unbounded",
  subsets: ["latin", "cyrillic"],
  weight: ["500", "700", "800"],
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "Абая Гарден — Шарилж устгал",
    template: "%s | Абая Гарден",
  },
  description:
    "Монголын анхны шарилж устгалын мэргэжлийн байгууллага. Шарилжны бодис цацах, хадах, зүлэг тарих, мод засах үйлчилгээ. Өдөр, цагаа сонгож онлайнаар захиалаарай.",
  openGraph: {
    title: "Абая Гарден — Шарилж устгал",
    description: "Шарилжгүй гудамж, ногоон зүлэгтэй хашаа. 2027 оны захиалга нээлттэй.",
    images: ["/logo.jpg"],
    locale: "mn_MN",
    type: "website",
  },
  icons: { icon: "/logo.jpg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="mn">
      <body className={`${unbounded.variable} ${manrope.variable} antialiased`}>{children}</body>
    </html>
  );
}
