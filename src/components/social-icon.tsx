import { FaFacebookF, FaInstagram, FaLinkedinIn, FaXTwitter, FaYoutube } from "react-icons/fa6";
import type { SocialPlatform } from "@/lib/site/social";

const ICONS = {
  facebook: FaFacebookF,
  instagram: FaInstagram,
  youtube: FaYoutube,
  x: FaXTwitter,
  linkedin: FaLinkedinIn,
} as const;

export function SocialIcon({ platform, size = 18 }: { platform: string; size?: number }) {
  const Glyph = ICONS[platform as SocialPlatform];
  if (!Glyph) return null;
  return <Glyph aria-hidden="true" size={size} />;
}
