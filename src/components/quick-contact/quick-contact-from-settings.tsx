import { getSiteSettings } from "@/lib/site/settings";
import { QuickContact } from "./quick-contact";

interface Props {
  variant?: "floating" | "inline";
  className?: string;
}

export async function QuickContactFromSettings({ variant = "floating", className }: Props) {
  const { quickContact } = await getSiteSettings();

  const show = quickContact?.show;
  if (show && !show.email && !show.call && !show.whatsapp) return null;

  return (
    <>
      {/* Keeps the footer readable above the mobile bar (0 height on desktop). */}
      {variant === "floating" && (
        <div aria-hidden="true" className="h-[var(--quick-contact-offset)] bg-primary" />
      )}
      <QuickContact
        variant={variant}
        className={className}
        config={quickContact?.config}
        show={quickContact?.show}
        position={quickContact?.position}
      />
    </>
  );
}
