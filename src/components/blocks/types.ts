import type { SiteImage } from "@/lib/site/types";

export type BlockImages = Map<string, SiteImage>;

export interface BlockProps<T> {
  data: T;
  images: BlockImages;
}
