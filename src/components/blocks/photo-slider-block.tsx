import type { PhotoSliderData } from "@/lib/blocks/registry";
import { PhotoSlider } from "./photo-slider";
import type { BlockProps } from "./types";

export function PhotoSliderBlock({ data, images }: BlockProps<PhotoSliderData>) {
  const slides = data.photos.flatMap((id) => {
    const image = images.get(id);
    return image ? [{ id, url: image.url, alt: image.alt }] : [];
  });
  if (slides.length === 0) return null;

  return (
    <section className="container-page pt-8">
      <PhotoSlider
        slides={slides}
        caption={data.caption}
        autoplay={data.autoplay === "on"}
        label="School photos"
      />
    </section>
  );
}
