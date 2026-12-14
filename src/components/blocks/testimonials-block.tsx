import type { TestimonialsSliderData } from "@/lib/blocks/registry";
import { getBlockImages } from "@/lib/blocks/images";
import { getVisibleTestimonials } from "@/lib/collections/queries";
import { SectionHeading } from "./section-heading";
import { type TestimonialItem, TestimonialsSlider } from "./testimonials-slider";

export async function TestimonialsBlock({ data }: { data: TestimonialsSliderData }) {
  const rows = await getVisibleTestimonials();
  if (rows.length === 0) return null;

  const photoIds = rows.flatMap((row) => (row.photoId ? [row.photoId] : []));
  const images = await getBlockImages(photoIds);

  const items: TestimonialItem[] = rows.map((row) => {
    const photo = row.photoId ? images.get(row.photoId) : undefined;
    return {
      id: row.id,
      name: row.authorName,
      relation: row.authorRelation,
      quote: row.quote,
      rating: row.rating,
      photo: photo ? { url: photo.url, alt: photo.alt } : null,
    };
  });

  return (
    <section className="bg-secondary/50 section-y">
      <div className="container-page">
        <SectionHeading eyebrow={data.eyebrow} heading={data.heading} intro={data.intro} />
        <TestimonialsSlider items={items} label={data.heading} />
      </div>
    </section>
  );
}
