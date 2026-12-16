"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2 } from "lucide-react";
import { type ReactNode, useCallback, useEffect, useRef, useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { Icon } from "@/components/icon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { submitAdmissionAction } from "@/lib/admissions/actions";
import {
  type AdmissionFormInput,
  admissionFormSchema,
  GENDER_LABELS,
  GENDERS,
  HEARD_FROM,
  HEARD_FROM_LABELS,
  RELATIONSHIP_LABELS,
  RELATIONSHIPS,
} from "@/lib/validation/admission";
import { Turnstile } from "./turnstile";

const controlClass =
  "border-input bg-background w-full rounded-md border px-3 text-sm focus-visible:outline-2";

type FieldName = keyof AdmissionFormInput;

function FormSection({
  number,
  title,
  description,
  children,
}: {
  number: number;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <fieldset className="space-y-6 rounded-3xl border bg-card p-5 shadow-soft sm:p-8">
      <legend className="sr-only">{title}</legend>
      <div className="flex items-start gap-4">
        <span
          aria-hidden="true"
          className="grid size-11 shrink-0 place-items-center rounded-full bg-gold font-display text-xl font-extrabold text-gold-foreground"
        >
          {number}
        </span>
        <div>
          <h3 className="font-display text-2xl font-extrabold text-primary">{title}</h3>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
      </div>
      <div className="grid gap-5 md:grid-cols-2">{children}</div>
    </fieldset>
  );
}

function FormField({
  name,
  label,
  required,
  hint,
  error,
  wide,
  children,
}: {
  name: FieldName;
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={wide ? "space-y-1.5 md:col-span-2" : "space-y-1.5"}>
      <Label htmlFor={name}>
        {label}
        {required && (
          <span aria-hidden="true" className="text-destructive">
            {" "}
            *
          </span>
        )}
      </Label>
      {children}
      {hint && (
        <p id={`${name}-hint`} className="text-xs text-muted-foreground">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${name}-error`} role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

interface AdmissionFormProps {
  classOptions: { value: string; label: string }[];
  sessionOptions: string[];
  siteKey: string | null;
  successMessage: string;
}

export function AdmissionForm({
  classOptions,
  sessionOptions,
  siteKey,
  successMessage,
}: AdmissionFormProps) {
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
    formState: { errors, submitCount },
  } = useForm<AdmissionFormInput>({
    resolver: zodResolver(admissionFormSchema),
    defaultValues: {
      studentName: "",
      dateOfBirth: "",
      guardianName: "",
      guardianPhone: "",
      guardianEmail: "",
      guardianOccupation: "",
      address: "",
      classApplying: "",
      session: sessionOptions[sessionOptions.length - 1] ?? "",
      previousSchool: "",
      lastClass: "",
      heardFrom: "",
      notes: "",
      consent: false,
    },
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
  const message = (name: FieldName) => errors[name]?.message as string | undefined;
  const errorCount = Object.keys(errors).length;
  const today = new Date().toISOString().slice(0, 10);

  const onSubmit = handleSubmit((values) => {
    setServerError(null);
    if (siteKey && !token) {
      setServerError("Please complete the security check below, then submit again.");
      return;
    }
    startTransition(async () => {
      const result = await submitAdmissionAction({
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
        className="space-y-4 rounded-3xl border bg-card p-8 text-center shadow-lift outline-none"
      >
        <Icon icon={CheckCircle2} className="mx-auto size-16 text-teal" />
        <h3 className="font-display text-3xl font-extrabold text-primary">Application received</h3>
        <p className="text-lg">{successMessage}</p>
        <p className="mx-auto w-fit rounded-xl bg-secondary px-6 py-3">
          Your reference number: <strong className="font-display text-xl">{reference}</strong>
        </p>
        <p className="text-sm text-muted-foreground">
          Please keep this number. If you gave an email address, a confirmation is on its way.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-8">
      {submitCount > 0 && errorCount > 0 && (
        <p
          role="alert"
          className="rounded-xl bg-destructive/10 p-4 text-sm font-medium text-destructive"
        >
          Please fix the {errorCount === 1 ? "1 field" : `${errorCount} fields`} marked in red
          below.
        </p>
      )}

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

      <FormSection
        number={1}
        title="Student details"
        description="Tell us about the child who will join."
      >
        <FormField
          name="studentName"
          label="Student's full name"
          required
          error={message("studentName")}
          wide
        >
          <Input {...fieldProps("studentName")} autoComplete="off" {...register("studentName")} />
        </FormField>
        <FormField name="dateOfBirth" label="Date of birth" required error={message("dateOfBirth")}>
          <Input
            {...fieldProps("dateOfBirth")}
            type="date"
            max={today}
            autoComplete="off"
            {...register("dateOfBirth")}
          />
        </FormField>
        <FormField name="gender" label="Gender" required error={message("gender")}>
          <select
            {...fieldProps("gender")}
            className={`${controlClass} min-h-11`}
            {...register("gender")}
          >
            <option value="">Select</option>
            {GENDERS.map((value) => (
              <option key={value} value={value}>
                {GENDER_LABELS[value]}
              </option>
            ))}
          </select>
        </FormField>
      </FormSection>

      <FormSection
        number={2}
        title="Parent or guardian details"
        description="We will use these details to contact you."
      >
        <FormField
          name="guardianName"
          label="Parent or guardian's name"
          required
          error={message("guardianName")}
        >
          <Input
            {...fieldProps("guardianName")}
            autoComplete="name"
            {...register("guardianName")}
          />
        </FormField>
        <FormField
          name="relationship"
          label="Relationship to the student"
          required
          error={message("relationship")}
        >
          <select
            {...fieldProps("relationship")}
            className={`${controlClass} min-h-11`}
            {...register("relationship")}
          >
            <option value="">Select</option>
            {RELATIONSHIPS.map((value) => (
              <option key={value} value={value}>
                {RELATIONSHIP_LABELS[value]}
              </option>
            ))}
          </select>
        </FormField>
        <FormField
          name="guardianPhone"
          label="Mobile number"
          required
          hint="10-digit number, we may call or WhatsApp you."
          error={message("guardianPhone")}
        >
          <Input
            {...fieldProps("guardianPhone", true)}
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            {...register("guardianPhone")}
          />
        </FormField>
        <FormField
          name="guardianEmail"
          label="Email address"
          hint="Optional. We will send a confirmation here."
          error={message("guardianEmail")}
        >
          <Input
            {...fieldProps("guardianEmail", true)}
            type="email"
            autoComplete="email"
            {...register("guardianEmail")}
          />
        </FormField>
        <FormField
          name="guardianOccupation"
          label="Occupation"
          error={message("guardianOccupation")}
          wide
        >
          <Input
            {...fieldProps("guardianOccupation")}
            autoComplete="organization-title"
            {...register("guardianOccupation")}
          />
        </FormField>
        <FormField name="address" label="Home address" required error={message("address")} wide>
          <textarea
            {...fieldProps("address")}
            rows={3}
            autoComplete="street-address"
            className={`${controlClass} min-h-24 py-2`}
            {...register("address")}
          />
        </FormField>
      </FormSection>

      <FormSection number={3} title="Education details" description="What are you applying for?">
        <FormField
          name="classApplying"
          label="Class applying for"
          required
          error={message("classApplying")}
        >
          <select
            {...fieldProps("classApplying")}
            className={`${controlClass} min-h-11`}
            {...register("classApplying")}
          >
            <option value="">Select a class</option>
            {classOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </FormField>
        <FormField name="session" label="Academic session" required error={message("session")}>
          <select
            {...fieldProps("session")}
            className={`${controlClass} min-h-11`}
            {...register("session")}
          >
            {sessionOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </FormField>
        <FormField
          name="previousSchool"
          label="Previous school or playgroup"
          hint="Optional."
          error={message("previousSchool")}
        >
          <Input
            {...fieldProps("previousSchool", true)}
            autoComplete="off"
            {...register("previousSchool")}
          />
        </FormField>
        <FormField
          name="lastClass"
          label="Last class attended"
          hint="Optional."
          error={message("lastClass")}
        >
          <Input {...fieldProps("lastClass", true)} autoComplete="off" {...register("lastClass")} />
        </FormField>
        <FormField name="heardFrom" label="How did you hear about us?" error={message("heardFrom")}>
          <select
            {...fieldProps("heardFrom")}
            className={`${controlClass} min-h-11`}
            {...register("heardFrom")}
          >
            {HEARD_FROM.map((value) => (
              <option key={value} value={value}>
                {HEARD_FROM_LABELS[value]}
              </option>
            ))}
          </select>
        </FormField>
        <FormField
          name="notes"
          label="Anything else we should know?"
          hint="Optional."
          error={message("notes")}
          wide
        >
          <textarea
            {...fieldProps("notes", true)}
            rows={3}
            className={`${controlClass} min-h-24 py-2`}
            {...register("notes")}
          />
        </FormField>
      </FormSection>

      <div className="space-y-5">
        <div className="space-y-1.5">
          <label className="flex items-start gap-3">
            <input
              type="checkbox"
              className="mt-1 size-5 shrink-0"
              {...fieldProps("consent")}
              {...register("consent")}
            />
            <span className="text-sm">
              I confirm the details above are correct and I agree to be contacted by the school
              about this application.
            </span>
          </label>
          {message("consent") && (
            <p id="consent-error" role="alert" className="text-sm text-destructive">
              {message("consent")}
            </p>
          )}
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
          {pending ? "Submitting..." : "Submit application"}
        </Button>
        <p className="text-xs text-muted-foreground">
          We only use these details to process your admission enquiry.
        </p>
      </div>
    </form>
  );
}
