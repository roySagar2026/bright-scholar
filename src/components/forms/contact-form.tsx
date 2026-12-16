"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { Icon } from "@/components/icon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { submitContactAction } from "@/lib/contact/actions";
import { type ContactFormInput, contactFormSchema } from "@/lib/validation/contact";
import { FormField } from "./form-field";
import { Turnstile } from "./turnstile";

const controlClass =
  "border-input bg-background w-full rounded-md border px-3 text-sm focus-visible:outline-2";

type FieldName = keyof ContactFormInput;

interface ContactFormProps {
  title: string;
  siteKey: string | null;
  successMessage: string;
}

export function ContactForm({ title, siteKey, successMessage }: ContactFormProps) {
  const [pending, startTransition] = useTransition();
  const [serverError, setServerError] = useState<string | null>(null);
  const [reference, setReference] = useState<string | null>(null);
  const [token, setToken] = useState("");
  const [resetKey, setResetKey] = useState(0);
  const [honeypot, setHoneypot] = useState("");
  const [startedAt] = useState(() => Date.now());
  const successRef = useRef<HTMLDivElement>(null);
  const handleToken = useCallback((value: string) => setToken(value), []);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ContactFormInput>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: { name: "", phone: "", email: "", message: "" },
  });

  useEffect(() => {
    if (reference) successRef.current?.focus();
  }, [reference]);

  const fieldProps = (name: FieldName, hasHint = false) => ({
    id: name,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby":
      [hasHint ? `${name}-hint` : null, errors[name] ? `${name}-error` : null]
        .filter(Boolean)
        .join(" ") || undefined,
  });
  const message = (name: FieldName) => errors[name]?.message;

  const onSubmit = handleSubmit((values) => {
    setServerError(null);
    if (siteKey && !token) {
      setServerError("Please complete the security check below, then send again.");
      return;
    }
    startTransition(async () => {
      const result = await submitContactAction({
        ...values,
        website: honeypot,
        startedAt,
        turnstileToken: token,
      });
      if (!result.ok) {
        setServerError(result.error);
        setResetKey((key) => key + 1);
        return;
      }
      setReference(result.reference);
    });
  });

  if (reference) {
    return (
      <div
        ref={successRef}
        tabIndex={-1}
        role="status"
        className="flex h-full flex-col items-center justify-center gap-4 rounded-3xl border bg-card p-8 text-center shadow-soft outline-none"
      >
        <Icon icon={CheckCircle2} className="size-16 text-teal" />
        <h3 className="font-display text-3xl font-extrabold text-primary">Message sent</h3>
        <p className="text-lg">{successMessage}</p>
        <p className="w-fit rounded-xl bg-secondary px-6 py-3">
          Your reference number: <strong className="font-display text-xl">{reference}</strong>
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="h-full space-y-5 rounded-3xl border bg-card p-5 shadow-soft sm:p-8"
    >
      <h3 className="font-display text-2xl font-extrabold text-primary">{title}</h3>

      {/* Honeypot: invisible to people, tempting to bots. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Leave this field empty
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
          />
        </label>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <FormField name="name" label="Your name" required error={message("name")}>
          <Input {...fieldProps("name")} autoComplete="name" {...register("name")} />
        </FormField>
        <FormField
          name="phone"
          label="Mobile number"
          required
          hint="10-digit number."
          error={message("phone")}
        >
          <Input
            {...fieldProps("phone", true)}
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            {...register("phone")}
          />
        </FormField>
        <FormField
          name="email"
          label="Email address"
          hint="Optional. We will send a confirmation here."
          error={message("email")}
          wide
        >
          <Input
            {...fieldProps("email", true)}
            type="email"
            autoComplete="email"
            {...register("email")}
          />
        </FormField>
        <FormField name="message" label="Your message" required error={message("message")} wide>
          <textarea
            {...fieldProps("message")}
            rows={5}
            className={`${controlClass} min-h-32 py-2`}
            {...register("message")}
          />
        </FormField>
      </div>

      {siteKey && <Turnstile siteKey={siteKey} onToken={handleToken} resetKey={resetKey} />}

      {serverError && (
        <p
          role="alert"
          className="rounded-xl bg-destructive/10 p-4 text-sm font-medium text-destructive"
        >
          {serverError}
        </p>
      )}

      <Button
        type="submit"
        size="lg"
        disabled={pending}
        className="w-full rounded-full bg-gold text-base font-semibold text-gold-foreground hover:bg-gold/90 sm:w-auto sm:px-10"
      >
        {pending ? "Sending..." : "Send message"}
      </Button>
      <p className="text-xs text-muted-foreground">
        We only use these details to reply to your message.
      </p>
    </form>
  );
}
