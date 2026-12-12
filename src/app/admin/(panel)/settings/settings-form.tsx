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
              />
            )}
          />
        </div>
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
            Offer dark mode to visitors (toggle arrives in Step 23)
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
