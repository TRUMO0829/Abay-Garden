import Image from "next/image";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getSiteContent } from "@/lib/cms/get-content";
import { getMedia } from "@/lib/media";

export async function Gallery() {
  const [{ gallery }, photos] = await Promise.all([getSiteContent(), getMedia("photo")]);
  if (photos.length === 0) return null;

  return (
    <section id="gallery" className="scroll-mt-4 py-16 sm:py-[88px]">
      <Container>
        <SectionHeading eyebrow={gallery.eyebrow} title={gallery.title} subtitle={gallery.subtitle || undefined} />
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {photos.map((p) => (
            <li key={p.id}>
              <figure className="overflow-hidden rounded-card border border-line bg-white">
                <a href={p.url} target="_blank" rel="noopener noreferrer" className="block">
                  <Image
                    src={p.url}
                    alt={p.title}
                    width={800}
                    height={600}
                    sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
                    className="aspect-[4/3] w-full object-cover transition-transform hover:scale-[1.02]"
                  />
                </a>
                <figcaption className="flex flex-col gap-1 p-5">
                  <span className="font-bold text-forest">{p.title}</span>
                  {p.caption ? <span className="text-[15px] text-muted">{p.caption}</span> : null}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
