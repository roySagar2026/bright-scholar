import { publicEnv } from "@/lib/env.public";

const base = publicEnv.NEXT_PUBLIC_MEDIA_BASE_URL?.replace(/\/$/, "");

export const mediaUrl = (key: string) => (base ? `${base}/${key}` : `/media/${key}`);

export const thumbKeyFor = (key: string) => key.replace(/\.webp$/, "-thumb.webp");

export const thumbUrl = (key: string) => mediaUrl(thumbKeyFor(key));
