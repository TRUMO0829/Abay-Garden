import type { Metadata } from "next";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { LegalPage } from "@/components/landing/LegalPage";
import { getSiteContent } from "@/lib/cms/get-content";

export async function generateMetadata(): Promise<Metadata> {
  const { dataDeletion } = await getSiteContent();
  return { title: dataDeletion.metaTitle };
}

export default async function Page() {
  const { dataDeletion, company, footer } = await getSiteContent();
  return (
    <>
      <Header />
      <LegalPage
        doc={dataDeletion}
        vars={{ email: company.email, phone: company.phoneDisplay }}
        other={{ href: "/nuutslal", label: footer.privacyLabel }}
      />
      <Footer />
    </>
  );
}
