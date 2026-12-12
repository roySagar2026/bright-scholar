"use client";

import { Mail, Phone } from "lucide-react";
import { Icon } from "@/components/icon";
import { trackEvent } from "@/lib/analytics";
import { buildContactLinks, type ContactConfig } from "@/lib/contact-links";
import { cn } from "@/lib/utils";
import { WhatsAppIcon } from "./whatsapp-icon";

const COUNTRY_CODE = "91";
const PHONE_NUMBER = "XXXXXXXXXX";
const WHATSAPP_NUMBER = "XXXXXXXXXX";
const SCHOOL_EMAIL = "info@brightscholar.example";
const WHATSAPP_MESSAGE = "Hi, I am enquiring about admission.";
const EMAIL_PREFILL = false;
const EMAIL_SUBJECT = "Admission Enquiry";
const EMAIL_BODY = "Hi, I am enquiring about admission.";
const FLOATING_POSITION: "left" | "right" = "right";

const DEFAULT_CONFIG: ContactConfig = {
  countryCode: COUNTRY_CODE,
  phoneNumber: PHONE_NUMBER,
  whatsappNumber: WHATSAPP_NUMBER,
  schoolEmail: SCHOOL_EMAIL,
  whatsappMessage: WHATSAPP_MESSAGE,
  emailPrefill: EMAIL_PREFILL,
  emailSubject: EMAIL_SUBJECT,
  emailBody: EMAIL_BODY,
};

type ChannelId = "email" | "call" | "whatsapp";

export interface QuickContactProps {
  variant?: "floating" | "inline";
  position?: "left" | "right";
  config?: Partial<ContactConfig>;
  show?: Partial<Record<ChannelId, boolean>>;
  className?: string;
}

export function QuickContact({
  variant = "floating",
  position = FLOATING_POSITION,
  config,
  show,
  className,
}: QuickContactProps) {
  const links = buildContactLinks({ ...DEFAULT_CONFIG, ...config });
  const floating = variant === "floating";

  const channels = [
    {
      id: "email",
      label: "Email",
      ariaLabel: "Email the school",
      href: links.mailto,
      icon: <Icon icon={Mail} size="lg" />,
      colors: "bg-gold text-gold-foreground",
      external: false,
    },
    {
      id: "call",
      label: "Call",
      ariaLabel: "Call the school",
      href: links.tel,
      icon: <Icon icon={Phone} size="lg" />,
      colors: "bg-primary text-primary-foreground",
      external: false,
    },
    {
      id: "whatsapp",
      label: "WhatsApp",
      ariaLabel: "Chat with the school on WhatsApp (opens in a new tab)",
      href: links.whatsapp,
      icon: <WhatsAppIcon className="size-6 shrink-0" />,
      colors: "bg-whatsapp text-whatsapp-foreground",
      external: true,
    },
  ] as const;

  const visible = channels.filter((channel) => show?.[channel.id] !== false);
  if (visible.length === 0) return null;

  return (
    <nav
      aria-label="Quick contact"
      className={cn(
        floating
          ? [
              "fixed inset-x-0 bottom-0 z-40 grid auto-cols-fr grid-flow-col gap-2 border-t bg-background/95 px-2 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom,0px))] shadow-lift backdrop-blur",
              "md:inset-x-auto md:bottom-6 md:flex md:flex-col md:gap-3 md:border-0 md:bg-transparent md:p-0 md:shadow-none md:backdrop-blur-none",
              position === "right" ? "md:right-6" : "md:left-6",
            ]
          : "flex flex-wrap gap-3",
        className,
      )}
    >
      {visible.map((channel) => (
        <a
          key={channel.id}
          href={channel.href}
          aria-label={channel.ariaLabel}
          {...(channel.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          onClick={() => trackEvent("quick_contact_click", { channel: channel.id })}
          className={cn(
            "group relative flex items-center justify-center font-semibold",
            "motion-safe:transition motion-safe:hover:-translate-y-0.5 motion-safe:active:scale-95",
            channel.colors,
            floating
              ? "min-h-[3.25rem] w-full flex-col gap-0.5 rounded-xl text-xs md:size-14 md:min-h-0 md:w-14 md:rounded-full md:shadow-lift"
              : "min-h-12 flex-row gap-2 rounded-xl px-5 text-sm shadow-soft",
          )}
        >
          {channel.icon}
          <span
            className={cn(
              floating &&
                "md:pointer-events-none md:absolute md:top-1/2 md:-translate-y-1/2 md:rounded-md md:bg-foreground md:px-2.5 md:py-1.5 md:whitespace-nowrap md:text-background md:opacity-0 md:transition-opacity md:group-hover:opacity-100 md:group-focus-visible:opacity-100",
              floating && (position === "right" ? "md:right-full md:mr-3" : "md:left-full md:ml-3"),
            )}
          >
            {channel.label}
          </span>
        </a>
      ))}
    </nav>
  );
}
