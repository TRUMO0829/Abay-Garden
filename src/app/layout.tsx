import type { Metadata } from "next";
import { Montserrat } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { getSiteContent } from "@/lib/cms/get-content";
import { getSiteUrl } from "@/lib/site-url";
import "./globals.css";

/** Montserrat — гарчиг ба текст хоёуланд (кирилл дэмждэг, variable font) */
const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin", "cyrillic"],
  display: "swap",
});

const siteUrl = getSiteUrl();

/** SEO текст админаас засагдана (CMS `seo`, `company` хэсэг). */
export async function generateMetadata(): Promise<Metadata> {
  const { seo, company } = await getSiteContent();
  return {
    metadataBase: new URL(siteUrl),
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
    ...(seo.googleVerification ? { verification: { google: seo.googleVerification } } : {}),
  };
}

/** Google-д зориулсан бизнесийн мэдээлэл (schema.org LocalBusiness) */
async function BusinessJsonLd() {
  const { company, seo, branches } = await getSiteContent();
  const phoneBranches = branches.items.filter((b) => b.phone);
  const data = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: company.name,
    alternateName: company.shortName,
    description: seo.description,
    url: siteUrl,
    logo: `${siteUrl}/logo.jpg`,
    image: `${siteUrl}/logo.jpg`,
    telephone: `+976${company.phone}`,
    foundingDate: "2018-05-15",
    email: company.email,
    address: { "@type": "PostalAddress", streetAddress: company.address, addressLocality: "Улаанбаатар", addressCountry: "MN" },
    areaServed: "MN",
    sameAs: [company.facebook],
    ...(phoneBranches.length
      ? {
          contactPoint: phoneBranches.map((b) => ({
            "@type": "ContactPoint",
            telephone: `+976${b.phone}`,
            contactType: "customer service",
            areaServed: b.name,
          })),
        }
      : {}),
  };
  // "<" escape — JSON доторх текстээр script таг хаагдахгүй
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="mn">
      <body className={`${montserrat.variable} antialiased`}>
        {children}
        <BusinessJsonLd />
        <Analytics />
      </body>
    </html>
  );
}
