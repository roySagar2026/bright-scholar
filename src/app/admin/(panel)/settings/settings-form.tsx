"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { type ReactNode, useState, useTransition } from "react";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { MediaPicker } from "@/components/admin/media-picker";
import { Icon } from "@/components/icon";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { MediaItem } from "@/lib/media/types";
import { contrastRatio } from "@/lib/site/contrast";
import { SOCIAL_LABELS, SOCIAL_PLATFORMS } from "@/lib/site/social";
import { type SiteSettingsInput, siteSettingsSchema } from "@/lib/validation/site-settings";
import { saveSiteSettingsAction } from "./actions";
import { buildContactLinks } from "@/lib/contact-links";

const selectClass =
  "border-input bg-background min-h-11 w-full rounded-md border px-3 text-sm focus-visible:outline-2";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card className="shadow-soft">
      <CardHeader>
        <CardTitle className="font-display text-xl">{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">{children}</CardContent>
    </Card>
  );
}

function Field({
  id,
  label,
  error,
  hint,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

export function SettingsForm({
  defaults,
  mediaItems,
}: {
  defaults: SiteSettingsInput;
  mediaItems: MediaItem[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [status, setStatus] = useState<{ type: "error" | "success"; text: string } | null>(null);

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isDirty },
  } = useForm<SiteSettingsInput>({
    resolver: zodResolver(siteSettingsSchema),
    defaultValues: defaults,
  });

  const phones = useFieldArray({ control, name: "phones" });
  const emails = useFieldArray({ control, name: "emails" });
  const socials = useFieldArray({ control, name: "socialLinks" });
  const topBar = useFieldArray({ control, name: "topBarItems" });
  const colors = watch("brandColors");
  const qc = watch("quickContact");
  const phoneList = watch("phones");
  const links = buildContactLinks({
    countryCode: qc.countryCode,
    phoneNumber: qc.callNumber,
    whatsappNumber: qc.whatsappNumber,
    schoolEmail: qc.schoolEmail,
    whatsappMessage: qc.whatsappMessage,
    emailPrefill: qc.emailPrefill,
    emailSubject: qc.emailSubject,
    emailBody: qc.emailBody,
  });
  const digitsOf = (value: string) => value.replace(/\D/g, "");
  const callNumberKnown =
    !/^\d{10}$/.test(qc.callNumber.replace(/\s|-/g, "")) ||
    phoneList.some((p) => digitsOf(p.value).endsWith(qc.callNumber.replace(/\D/g, "")));
  const hasPlaceholder = /X{10}/i.test(`${qc.callNumber}${qc.whatsappNumber}`);

  const onSubmit = handleSubmit((values) => {
    setStatus(null);
    startTransition(async () => {
      const result = await saveSiteSettingsAction(values);
      if (!result.ok) return setStatus({ type: "error", text: result.error });
      setStatus({ type: "success", text: "Settings saved. The public site is updated." });
      router.refresh();
    });
  });

  const colorFields = [
    { name: "primary", label: "Primary (navy)", against: "#ffffff", note: "white text" },
    { name: "accent", label: "Accent (gold)", against: "#0a1f44", note: "navy text" },
    { name: "trust", label: "Trust (teal)", against: "#ffffff", note: "white text" },
  ] as const;

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6 pb-24">
      <Section title="School identity">
        <Field id="schoolName" label="School name" error={errors.schoolName?.message}>
          <Input id="schoolName" {...register("schoolName")} />
        </Field>
        <Field id="tagline" label="Tagline" error={errors.tagline?.message}>
          <Input id="tagline" {...register("tagline")} />
        </Field>
        <Field id="address" label="Address" error={errors.address?.message}>
          <Input id="address" autoComplete="street-address" {...register("address")} />
        </Field>
        <Field
          id="mapEmbedUrl"
          label="Google Map embed (shown on the Contact page)"
          hint="In Google Maps, search your school, click Share, choose Embed a map and copy the HTML. You can paste all of it, or just the link inside src=..."
          error={errors.mapEmbedUrl?.message}
        >
          <Input id="mapEmbedUrl" {...register("mapEmbedUrl")} />
        </Field>
        <div className="grid gap-5 md:grid-cols-3">
          <Field id="addressLocality" label="City or town" error={errors.addressLocality?.message}>
            <Input
              id="addressLocality"
              autoComplete="address-level2"
              {...register("addressLocality")}
            />
          </Field>
          <Field id="addressRegion" label="State" error={errors.addressRegion?.message}>
            <Input
              id="addressRegion"
              autoComplete="address-level1"
              {...register("addressRegion")}
            />
          </Field>
          <Field
            id="postalCode"
            label="PIN code"
            hint="6 digits"
            error={errors.postalCode?.message}
          >
            <Input
              id="postalCode"
              inputMode="numeric"
              autoComplete="postal-code"
              {...register("postalCode")}
            />
          </Field>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          <Field
            id="foundedYear"
            label="Year founded (optional)"
            error={errors.foundedYear?.message}
          >
            <Input
              id="foundedYear"
              inputMode="numeric"
              placeholder="2010"
              {...register("foundedYear")}
            />
          </Field>
          <Field
            id="googleBusinessUrl"
            label="Google Business Profile link (optional)"
            hint="Helps search and AI engines recognise your school. Add it once your profile exists."
            error={errors.googleBusinessUrl?.message}
          >
            <Input
              id="googleBusinessUrl"
              placeholder="https://..."
              {...register("googleBusinessUrl")}
            />
          </Field>
          <Field
            id="accreditation"
            label="Affiliation and recognition (optional)"
            hint="For example the board you are affiliated with and your number. Published on the Key facts page. Leave it empty until you have real details: text starting with 'Demo' is never published."
            error={errors.accreditation?.message}
          >
            <Input id="accreditation" {...register("accreditation")} />
          </Field>
        </div>
        <Field id="footerText" label="Footer text" error={errors.footerText?.message}>
          <Input id="footerText" {...register("footerText")} />
        </Field>
      </Section>

      <Section title="Logos and favicon">
        <div className="grid gap-6 md:grid-cols-3">
          <Controller
            control={control}
            name="logoLightId"
            render={({ field }) => (
              <MediaPicker
                label="Logo (light background)"
                value={field.value}
                onChange={field.onChange}
                items={mediaItems}
              />
            )}
          />
          <Controller
            control={control}
            name="logoDarkId"
            render={({ field }) => (
              <MediaPicker
                label="Logo (dark background)"
                value={field.value}
                onChange={field.onChange}
                items={mediaItems}
              />
            )}
          />
          <Controller
            control={control}
            name="faviconId"
            render={({ field }) => (
              <MediaPicker
                label="Favicon"
                value={field.value}
                onChange={field.onChange}
                items={mediaItems}
                allowIcons
              />
            )}
          />
        </div>
        <p className="text-sm text-muted-foreground">
          Favicon: upload an <strong>.ico</strong> file in the Media library (a square icon that
          includes 32x32 and 48x48 sizes works best), then choose it here. A square PNG also works.
        </p>
      </Section>

      <Section title="Phones and emails">
        <div className="space-y-3">
          <Label>Phone numbers</Label>
          {phones.fields.map((field, index) => (
            <div key={field.id} className="flex items-start gap-2">
              <div className="flex-1 space-y-1">
                <Input aria-label={`Phone ${index + 1}`} {...register(`phones.${index}.value`)} />
                {errors.phones?.[index]?.value && (
                  <p role="alert" className="text-sm text-destructive">
                    {errors.phones[index]?.value?.message}
                  </p>
                )}
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-11"
                aria-label={`Remove phone ${index + 1}`}
                onClick={() => phones.remove(index)}
              >
                <Icon icon={Trash2} />
              </Button>
            </div>
          ))}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => phones.append({ value: "" })}
            disabled={phones.fields.length >= 5}
          >
            <Icon icon={Plus} size="sm" /> Add phone
          </Button>
        </div>

        <div className="space-y-3">
          <Label>Email addresses</Label>
          {emails.fields.map((field, index) => (
            <div key={field.id} className="flex items-start gap-2">
              <div className="flex-1 space-y-1">
                <Input
                  type="email"
                  aria-label={`Email ${index + 1}`}
                  {...register(`emails.${index}.value`)}
                />
                {errors.emails?.[index]?.value && (
                  <p role="alert" className="text-sm text-destructive">
                    {errors.emails[index]?.value?.message}
                  </p>
                )}
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-11"
                aria-label={`Remove email ${index + 1}`}
                onClick={() => emails.remove(index)}
              >
                <Icon icon={Trash2} />
              </Button>
            </div>
          ))}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => emails.append({ value: "" })}
            disabled={emails.fields.length >= 5}
          >
            <Icon icon={Plus} size="sm" /> Add email
          </Button>
        </div>
      </Section>

      <Section title="Social links">
        {socials.fields.map((field, index) => (
          <div key={field.id} className="grid gap-2 sm:grid-cols-[12rem_1fr_auto] sm:items-start">
            <select
              aria-label={`Social network ${index + 1}`}
              className={selectClass}
              {...register(`socialLinks.${index}.platform`)}
            >
              {SOCIAL_PLATFORMS.map((platform) => (
                <option key={platform} value={platform}>
                  {SOCIAL_LABELS[platform]}
                </option>
              ))}
            </select>
            <div className="space-y-1">
              <Input
                aria-label={`Social link ${index + 1}`}
                placeholder="https://..."
                {...register(`socialLinks.${index}.url`)}
              />
              {errors.socialLinks?.[index]?.url && (
                <p role="alert" className="text-sm text-destructive">
                  {errors.socialLinks[index]?.url?.message}
                </p>
              )}
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-11"
              aria-label={`Remove social link ${index + 1}`}
              onClick={() => socials.remove(index)}
            >
              <Icon icon={Trash2} />
            </Button>
          </div>
        ))}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => socials.append({ platform: "facebook", url: "" })}
          disabled={socials.fields.length >= 8}
        >
          <Icon icon={Plus} size="sm" /> Add social link
        </Button>
      </Section>

      <Section title="Top bar items">
        <p className="text-sm text-muted-foreground">
          Phone and email items link automatically. Leave &quot;Link&quot; empty unless you want a
          custom one.
        </p>
        {topBar.fields.map((field, index) => (
          <div
            key={field.id}
            className="grid gap-2 md:grid-cols-[9rem_1fr_1fr_auto] md:items-start"
          >
            <select
              aria-label={`Top bar type ${index + 1}`}
              className={selectClass}
              {...register(`topBarItems.${index}.type`)}
            >
              <option value="address">Address</option>
              <option value="phone">Phone</option>
              <option value="email">Email</option>
              <option value="custom">Custom</option>
            </select>
            <div className="space-y-1">
              <Input
                aria-label={`Top bar text ${index + 1}`}
                placeholder="Text to show"
                {...register(`topBarItems.${index}.label`)}
              />
              {errors.topBarItems?.[index]?.label && (
                <p role="alert" className="text-sm text-destructive">
                  {errors.topBarItems[index]?.label?.message}
                </p>
              )}
            </div>
            <div className="space-y-1">
              <Input
                aria-label={`Top bar link ${index + 1}`}
                placeholder="Link (optional)"
                {...register(`topBarItems.${index}.href`)}
              />
              {errors.topBarItems?.[index]?.href && (
                <p role="alert" className="text-sm text-destructive">
                  {errors.topBarItems[index]?.href?.message}
                </p>
              )}
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-11"
              aria-label={`Remove top bar item ${index + 1}`}
              onClick={() => topBar.remove(index)}
            >
              <Icon icon={Trash2} />
            </Button>
          </div>
        ))}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => topBar.append({ type: "custom", label: "", href: "" })}
          disabled={topBar.fields.length >= 6}
        >
          <Icon icon={Plus} size="sm" /> Add item
        </Button>
      </Section>

      <Section title="Quick Contact buttons">
        <p className="text-sm text-muted-foreground">
          The Email, Call and WhatsApp buttons shown on every public page. Only WhatsApp has a
          pre-filled message.
        </p>

        <div className="grid gap-5 md:grid-cols-3">
          <Field
            id="qc-country"
            label="Country code (without +)"
            error={errors.quickContact?.countryCode?.message}
          >
            <Input id="qc-country" inputMode="numeric" {...register("quickContact.countryCode")} />
          </Field>
          <Field
            id="qc-call"
            label="Call number (10 digits)"
            error={errors.quickContact?.callNumber?.message}
          >
            <Input id="qc-call" inputMode="tel" {...register("quickContact.callNumber")} />
          </Field>
          <Field
            id="qc-wa"
            label="WhatsApp number (10 digits)"
            error={errors.quickContact?.whatsappNumber?.message}
          >
            <Input id="qc-wa" inputMode="tel" {...register("quickContact.whatsappNumber")} />
          </Field>
        </div>

        {!callNumberKnown && (
          <p role="status" className="rounded-lg bg-gold/20 p-3 text-sm">
            This Call number doesn&apos;t match any number under &quot;Phones and emails&quot;. Keep
            them identical everywhere, because search engines compare them.
          </p>
        )}

        <Field id="qc-email" label="School email" error={errors.quickContact?.schoolEmail?.message}>
          <Input id="qc-email" type="email" {...register("quickContact.schoolEmail")} />
        </Field>

        <Field
          id="qc-wa-message"
          label="WhatsApp pre-filled message"
          hint="Leave empty to open the chat without a message."
          error={errors.quickContact?.whatsappMessage?.message}
        >
          <Input id="qc-wa-message" {...register("quickContact.whatsappMessage")} />
        </Field>

        <div className="flex items-center gap-3">
          <input
            id="qc-prefill"
            type="checkbox"
            className="size-5"
            {...register("quickContact.emailPrefill")}
          />
          <Label htmlFor="qc-prefill">Pre-fill the email subject and message</Label>
        </div>
        {qc.emailPrefill && (
          <div className="grid gap-5 md:grid-cols-2">
            <Field
              id="qc-subject"
              label="Email subject"
              error={errors.quickContact?.emailSubject?.message}
            >
              <Input id="qc-subject" {...register("quickContact.emailSubject")} />
            </Field>
            <Field
              id="qc-body"
              label="Email message"
              error={errors.quickContact?.emailBody?.message}
            >
              <Input id="qc-body" {...register("quickContact.emailBody")} />
            </Field>
          </div>
        )}

        <fieldset className="space-y-3">
          <legend className="text-sm font-medium">Show these buttons</legend>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            {(
              [
                ["showEmail", "Email"],
                ["showCall", "Call"],
                ["showWhatsapp", "WhatsApp"],
              ] as const
            ).map(([name, label]) => (
              <div key={name} className="flex min-h-11 items-center gap-2">
                <input
                  id={`qc-${name}`}
                  type="checkbox"
                  className="size-5"
                  {...register(`quickContact.${name}`)}
                />
                <Label htmlFor={`qc-${name}`}>{label}</Label>
              </div>
            ))}
          </div>
        </fieldset>

        <Field id="qc-position" label="Desktop floating position">
          <select
            id="qc-position"
            className={selectClass}
            {...register("quickContact.floatingPosition")}
          >
            <option value="right">Bottom right</option>
            <option value="left">Bottom left</option>
          </select>
        </Field>

        <div className="space-y-3 rounded-xl border bg-muted/60 p-4" aria-live="polite">
          <p className="text-sm font-semibold">Live preview of the generated links</p>
          {hasPlaceholder && (
            <p className="text-sm">
              A placeholder number (XXXXXXXXXX) is still in use. Replace it before launch.
            </p>
          )}
          <ul className="space-y-3 text-sm">
            {[
              { label: "Call", href: links.tel, shown: qc.showCall },
              { label: "WhatsApp", href: links.whatsapp, shown: qc.showWhatsapp },
              { label: "Email", href: links.mailto, shown: qc.showEmail },
            ].map((item) => (
              <li key={item.label} className="space-y-1">
                <span className="font-medium">
                  {item.label}
                  {!item.shown && " (hidden on the site)"}
                </span>
                <code className="block rounded-md border bg-background p-2 text-xs break-all">
                  {item.href}
                </code>
                <a
                  href={item.href}
                  {...(item.href.startsWith("https")
                    ? { target: "_blank", rel: "noopener noreferrer" }
                    : {})}
                  className="inline-flex min-h-11 items-center text-xs text-primary underline"
                >
                  Test this link
                </a>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section title="Brand colors">
        <div className="grid gap-5 md:grid-cols-3">
          {colorFields.map(({ name, label, against, note }) => {
            const value = colors[name];
            const ratio = contrastRatio(value, against);
            return (
              <div key={name} className="space-y-2">
                <Label htmlFor={`color-${name}`}>{label}</Label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    aria-label={`${label} picker`}
                    value={/^#[0-9a-f]{6}$/i.test(value) ? value : "#000000"}
                    onChange={(e) =>
                      setValue(`brandColors.${name}`, e.target.value, {
                        shouldDirty: true,
                        shouldValidate: true,
                      })
                    }
                    className="size-11 shrink-0 cursor-pointer rounded-md border"
                  />
                  <Input id={`color-${name}`} {...register(`brandColors.${name}`)} />
                </div>
                {errors.brandColors?.[name] && (
                  <p role="alert" className="text-sm text-destructive">
                    {errors.brandColors[name]?.message}
                  </p>
                )}
                {ratio > 0 && (
                  <p className={ratio >= 4.5 ? "text-xs text-teal" : "text-xs text-destructive"}>
                    {ratio.toFixed(1)}:1 with {note}{" "}
                    {ratio >= 4.5 ? "(passes AA)" : "(below AA 4.5:1, text may be hard to read)"}
                  </p>
                )}
              </div>
            );
          })}
        </div>
        <div className="flex items-center gap-3">
          <input
            id="darkModeEnabled"
            type="checkbox"
            className="size-5"
            {...register("darkModeEnabled")}
          />
          <Label htmlFor="darkModeEnabled">
            Show a dark mode switch to visitors (they can still use the light theme)
          </Label>
        </div>
      </Section>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t bg-background/95 p-3 backdrop-blur lg:left-64">
        <div className="container-page flex items-center gap-3">
          <Button type="submit" disabled={pending || !isDirty}>
            {pending ? "Saving..." : "Save changes"}
          </Button>
          {status && (
            <p
              role={status.type === "error" ? "alert" : "status"}
              className={status.type === "error" ? "text-sm text-destructive" : "text-sm text-teal"}
            >
              {status.text}
            </p>
          )}
        </div>
      </div>
    </form>
  );
}
