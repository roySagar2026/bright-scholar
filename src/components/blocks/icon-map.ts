import {
  Apple,
  BookOpen,
  Bus,
  Cctv,
  FlaskConical,
  GraduationCap,
  Handshake,
  Heart,
  Library,
  type LucideIcon,
  Monitor,
  Music,
  Palette,
  School,
  ShieldCheck,
  Smile,
  Sparkles,
  Star,
  Trophy,
  Users,
  Volleyball,
} from "lucide-react";
import type { IconName } from "@/lib/blocks/icon-names";

const ICON_MAP: Record<IconName, LucideIcon> = {
  GraduationCap,
  ShieldCheck,
  Users,
  Star,
  Handshake,
  BookOpen,
  School,
  Monitor,
  FlaskConical,
  Library,
  Volleyball,
  Cctv,
  Bus,
  Heart,
  Sparkles,
  Trophy,
  Palette,
  Music,
  Apple,
  Smile,
};

export function getIcon(name: string): LucideIcon {
  return (ICON_MAP as Record<string, LucideIcon>)[name] ?? School;
}
