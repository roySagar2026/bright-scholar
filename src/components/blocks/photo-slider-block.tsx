import type { PhotoSliderData } from "@/lib/blocks/registry";
import { PhotoSlider } from "./photo-slider";
import { SectionHeading } from "./section-heading";
import type { BlockProps } from "./types";

export function PhotoSliderBlock({ data, images }: BlockProps<PhotoSliderData>) {
  const slides = data.photos.flatMap((id) => {
    const image = images.get(id);
    return image ? [{ id, url: image.url, alt: image.alt }] : [];
  });
  if (slides.length === 0) return null;

  const hasHeading = data.heading !== "";
  const slider = (
    <PhotoSlider
      slides={slides}
      caption={data.caption}
      autoplay={data.autoplay === "on"}
      label={data.heading || "School photos"}
      priority={!hasHeading}
    />
  );

  if (!hasHeading) return <section className="container-page pt-8">{slider}</section>;

  return (
    <section className="section-y">
      <div className="container-page">
        <SectionHeading eyebrow={data.eyebrow} heading={data.heading} intro={data.intro} />
        {slider}
      </div>
    </section>
  );
}
