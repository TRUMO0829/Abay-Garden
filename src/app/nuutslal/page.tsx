import type { Metadata } from "next";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { LegalPage } from "@/components/landing/LegalPage";
import { getSiteContent } from "@/lib/cms/get-content";

export async function generateMetadata(): Promise<Metadata> {
  const { privacy } = await getSiteContent();
  return { title: privacy.metaTitle };
}

export default async function Page() {
  const { privacy, company, footer } = await getSiteContent();
  return (
    <>
      <Header />
      <LegalPage
        doc={privacy}
        vars={{ email: company.email, phone: company.phoneDisplay }}
        other={{ href: "/ugugdul-ustgah", label: footer.deletionLabel }}
      />
      <Footer />
    </>
  );
}
