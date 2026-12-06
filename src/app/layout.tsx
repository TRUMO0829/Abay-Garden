import type { Metadata } from "next";
import { Montserrat } from "next/font/google";
import { getSiteContent } from "@/lib/cms/get-content";
import "./globals.css";

/** Montserrat — гарчиг ба текст хоёуланд (кирилл дэмждэг, variable font) */
const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin", "cyrillic"],
  display: "swap",
});

/** SEO текст админаас засагдана (CMS `seo`, `company` хэсэг). */
export async function generateMetadata(): Promise<Metadata> {
  const { seo, company } = await getSiteContent();
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
    title: { default: seo.title, template: `%s | ${company.shortName}` },
    description: seo.description,
    openGraph: {
      title: seo.title,
      description: seo.ogDescription,
      images: ["/logo.jpg"],
      locale: "mn_MN",
      type: "website",
    },
    icons: { icon: "/logo.jpg" },
  };
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="mn">
      <body className={`${montserrat.variable} antialiased`}>{children}</body>
    </html>
  );
}
