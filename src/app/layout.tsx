import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Figtree, Inter } from "next/font/google";
import { Providers } from "@/components/providers";
import { publicEnv } from "@/lib/env.public";
import "./globals.css";
import { cn } from "@/lib/utils";
import { env } from "@/lib/env";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--ff-display",
  display: "swap",
});

const body = Figtree({
  subsets: ["latin"],
  variable: "--ff-body",
  display: "swap",
});

const siteName = publicEnv.NEXT_PUBLIC_SITE_NAME;

export const metadata: Metadata = {
  metadataBase: new URL(publicEnv.NEXT_PUBLIC_SITE_URL),
  title: {
    default: `${siteName} | Nurturing Bright Minds`,
    template: `%s | ${siteName}`,
  },
  description: `${siteName} is a school in Cooch Behar offering Play Group to Standard II in a safe, caring environment.`,
  robots: env.APP_ENV === "production" ? undefined : { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0f2f66",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`} suppressHydrationWarning>
      <body className="min-h-dvh">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
