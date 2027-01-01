export const ICON_MIME = "image/x-icon";

export interface MediaItem {
  id: string;
  url: string;
  thumbUrl: string;
  altText: string;
  fileName: string;
  mimeType: string;
  width: number | null;
  height: number | null;
  sizeBytes: number;
  createdAt: string;
}
