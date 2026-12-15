// Эзэмшигч: abay-garden-41 — Туршлага: ажлын тойм, постерууд (админ оруулна), сэтгэгдэл, CTA.
import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { CtaBanner } from "@/components/landing/CtaBanner";
import { PageHeader } from "@/components/landing/PageHeader";
import { ExperienceStats } from "@/components/experience/ExperienceStats";
import { ExperienceTestimonials } from "@/components/experience/ExperienceTestimonials";
import { AboutSection } from "@/components/experience/AboutSection";
import { PosterGallery } from "@/components/experience/PosterGallery";
import { getSiteContent } from "@/lib/cms/get-content";
import { getFacebookPosts } from "@/lib/facebook-posts";
import { getMedia } from "@/lib/media";

export async function generateMetadata(): Promise<Metadata> {
  const { pages } = await getSiteContent();
  return { title: pages.experienceTitle, description: pages.experienceDescription };
}

/** Постын эхний хоосон биш мөр, 90 тэмдэгтээс урт бол тасална. */
function postTitle(message: string | null, fallback: string): string {
  const line = message?.split("\n").map((l) => l.trim()).find(Boolean);
  if (!line) return fallback;
  const chars = Array.from(line);
  return chars.length > 90 ? `${chars.slice(0, 90).join("").trimEnd()}…` : line;
}

export default async function ExperiencePage() {
  const [c, media, posts] = await Promise.all([getSiteContent(), getMedia("photo"), getFacebookPosts(12)]);
  const posters = [
    ...media.map(({ id, title, caption, url }) => ({ id, title, caption, url })),
    ...posts.map((p) => ({
      id: `fb-${p.id}`,
      title: postTitle(p.message, c.gallery.facebookFallbackTitle),
      caption: null,
      url: p.imageUrl,
      href: p.permalinkUrl,
    })),
  ];

  return (
    <>
      <Header />
      <main id="main">
        <PageHeader eyebrow={c.stats.eyebrow} title={c.stats.title} />
        <section className="pt-10 pb-6 sm:pt-14">
          <Container>
            <ExperienceStats stats={c.stats} />
          </Container>
        </section>

        <AboutSection about={c.about} />

        <section id="posters" className="scroll-mt-4 py-12 sm:py-16">
          <Container>
            <SectionHeading eyebrow={c.gallery.eyebrow} title={c.gallery.title} subtitle={c.gallery.subtitle || undefined} />
            {posters.length > 0 ? (
              <PosterGallery posters={posters} linkLabel={c.gallery.facebookLinkLabel} />
            ) : (
              <div className="rounded-card border border-dashed border-field bg-white p-8 text-center sm:p-12">
                {c.gallery.emptyText ? <p className="text-[17px] text-ink">{c.gallery.emptyText}</p> : null}
                <p className="mt-2 text-[15px] text-muted">
                  Бидний хийсэн ажлуудыг{" "}
                  <a
                    href={c.company.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold text-forest underline hover:text-brand-text"
                  >
                    {c.company.facebookLabel}
                  </a>{" "}
                  хуудаснаас үзээрэй.
                </p>
              </div>
            )}
          </Container>
        </section>

        <ExperienceTestimonials testimonials={c.testimonials} />
        <div className="pt-6">
          <CtaBanner />
        </div>
      </main>
      <Footer />
    </>
  );
}
