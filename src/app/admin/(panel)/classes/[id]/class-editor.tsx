"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { type ReactNode, useState, useTransition } from "react";
import { type UseFormRegisterReturn, useFieldArray, useForm } from "react-hook-form";
import { Icon } from "@/components/icon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CATEGORY_LABELS, FEE_CATEGORIES, FEE_FREQUENCIES, FREQUENCY_LABELS } from "@/lib/fees";
import {
  type ClassDetailsInput,
  classDetailsSchema,
  type FeeItemsInput,
  feeItemsSchema,
  type SyllabusInput,
  syllabusSchema,
} from "@/lib/validation/classes";
import { saveClassDetailsAction, saveFeeItemsAction, saveSyllabusAction } from "../actions";

const controlClass =
  "border-input bg-background w-full rounded-md border px-3 text-sm focus-visible:outline-2";

type Status = { type: "error" | "success"; text: string } | null;

function Panel({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className="space-y-5 rounded-xl border bg-card p-4 shadow-soft sm:p-6">
      <header>
        <h2 className="font-display text-xl font-bold">{title}</h2>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </header>
      {children}
    </section>
  );
}

function SaveBar({
  pending,
  dirty,
  status,
  label,
}: {
  pending: boolean;
  dirty: boolean;
  status: Status;
  label: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-3 border-t pt-4">
      <Button type="submit" disabled={pending || !dirty}>
        {pending ? "Saving..." : label}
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
  );
}

function RowTools({
  index,
  total,
  onMove,
  onRemove,
  name,
}: {
  index: number;
  total: number;
  onMove: (to: number) => void;
  onRemove: () => void;
  name: string;
}) {
  return (
    <div className="flex gap-1">
      <Button
        type="button"
        variant="outline"
        size="icon"
        className="size-11"
        aria-label={`Move ${name} up`}
        disabled={index === 0}
        onClick={() => onMove(index - 1)}
      >
        <Icon icon={ArrowUp} />
      </Button>
      <Button
        type="button"
        variant="outline"
        size="icon"
        className="size-11"
        aria-label={`Move ${name} down`}
        disabled={index === total - 1}
        onClick={() => onMove(index + 1)}
      >
        <Icon icon={ArrowDown} />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-11"
        aria-label={`Remove ${name}`}
        onClick={onRemove}
      >
        <Icon icon={Trash2} />
      </Button>
    </div>
  );
}

function RowList({
  label,
  fields,
  getRegister,
  getError,
  onMove,
  onRemove,
  onAdd,
  max,
  addLabel,
  placeholder,
}: {
  label: string;
  fields: { id: string }[];
  getRegister: (index: number) => UseFormRegisterReturn;
  getError: (index: number) => string | undefined;
  onMove: (from: number, to: number) => void;
  onRemove: (index: number) => void;
  onAdd: () => void;
  max: number;
  addLabel: string;
  placeholder?: string;
}) {
  return (
    <div className="space-y-3">
      <p className="text-sm font-medium">{label}</p>
      {fields.map((field, index) => (
        <div key={field.id} className="flex items-start gap-2">
          <div className="flex-1 space-y-1">
            <Input
              aria-label={`${label} ${index + 1}`}
              placeholder={placeholder}
              {...getRegister(index)}
            />
            {getError(index) && (
              <p role="alert" className="text-sm text-destructive">
                {getError(index)}
              </p>
            )}
          </div>
          <RowTools
            index={index}
            total={fields.length}
            name={`${label} ${index + 1}`}
            onMove={(to) => onMove(index, to)}
            onRemove={() => onRemove(index)}
          />
        </div>
      ))}
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={fields.length >= max}
        onClick={onAdd}
      >
        <Icon icon={Plus} size="sm" /> {addLabel}
      </Button>
    </div>
  );
}

function useSaver() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [status, setStatus] = useState<Status>(null);

  const save = <T,>(
    values: T,
    action: (values: T) => Promise<{ ok: boolean; error?: string }>,
    onDone: (values: T) => void,
  ) => {
    setStatus(null);
    startTransition(async () => {
      const result = await action(values);
      if (!result.ok) return setStatus({ type: "error", text: result.error ?? "Could not save." });
      onDone(values);
      setStatus({ type: "success", text: "Saved. The public pages are updated." });
      router.refresh();
    });
  };

  return { pending, status, save };
}

function DetailsForm({ classId, defaults }: { classId: string; defaults: ClassDetailsInput }) {
  const { pending, status, save } = useSaver();
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<ClassDetailsInput>({
    resolver: zodResolver(classDetailsSchema),
    defaultValues: defaults,
  });
  const outcomes = useFieldArray({ control, name: "outcomes" });
  const curricular = useFieldArray({ control, name: "curricular" });

  const onSubmit = handleSubmit((values) =>
    save(values, (v) => saveClassDetailsAction(classId, v), reset),
  );

  return (
    <form onSubmit={onSubmit} noValidate>
      <Panel title="Class details" description="Shown on the Course page and on the class cards.">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="class-name">Class name</Label>
            <Input id="class-name" {...register("name")} />
            {errors.name && (
              <p role="alert" className="text-sm text-destructive">
                {errors.name.message}
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="class-age">Age</Label>
            <Input id="class-age" placeholder="3+ years" {...register("ageLabel")} />
            {errors.ageLabel && (
              <p role="alert" className="text-sm text-destructive">
                {errors.ageLabel.message}
              </p>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="class-short">Short description (home page card)</Label>
          <Input id="class-short" {...register("shortDescription")} />
          {errors.shortDescription && (
            <p role="alert" className="text-sm text-destructive">
              {errors.shortDescription.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="class-overview">Course overview</Label>
          <textarea
            id="class-overview"
            rows={5}
            className={`${controlClass} min-h-28 py-2`}
            {...register("overview")}
          />
          <p className="text-xs text-muted-foreground">Leave a blank line between paragraphs.</p>
          {errors.overview && (
            <p role="alert" className="text-sm text-destructive">
              {errors.overview.message}
            </p>
          )}
        </div>

        <RowList
          label="Learning outcome"
          fields={outcomes.fields}
          getRegister={(i) => register(`outcomes.${i}.value` as const)}
          getError={(i) => errors.outcomes?.[i]?.value?.message}
          onMove={(from, to) => outcomes.move(from, to)}
          onRemove={(i) => outcomes.remove(i)}
          onAdd={() => outcomes.append({ value: "" })}
          max={8}
          addLabel="Add outcome"
          placeholder="Reads simple words"
        />

        <RowList
          label="Co-curricular activity"
          fields={curricular.fields}
          getRegister={(i) => register(`curricular.${i}.value` as const)}
          getError={(i) => errors.curricular?.[i]?.value?.message}
          onMove={(from, to) => curricular.move(from, to)}
          onRemove={(i) => curricular.remove(i)}
          onAdd={() => curricular.append({ value: "" })}
          max={10}
          addLabel="Add activity"
          placeholder="Music and dance"
        />

        <label className="flex min-h-11 items-center gap-2 text-sm">
          <input type="checkbox" className="size-5" {...register("isVisible")} /> Show this class on
          the website
        </label>

        <SaveBar pending={pending} dirty={isDirty} status={status} label="Save details" />
      </Panel>
    </form>
  );
}

function FeesForm({ classId, defaults }: { classId: string; defaults: FeeItemsInput["items"] }) {
  const { pending, status, save } = useSaver();
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<FeeItemsInput>({
    resolver: zodResolver(feeItemsSchema),
    defaultValues: { items: defaults },
  });
  const items = useFieldArray({ control, name: "items" });

  const onSubmit = handleSubmit((values) =>
    save(values, (v) => saveFeeItemsAction(classId, v), reset),
  );

  return (
    <form onSubmit={onSubmit} noValidate>
      <Panel
        title="Fees"
        description="Amounts in whole rupees. Optional items (like the school bus) are listed separately and not added to totals."
      >
        {items.fields.length === 0 && (
          <p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
            No fee items yet.
          </p>
        )}

        <ul className="space-y-4">
          {items.fields.map((field, index) => {
            const itemErrors = errors.items?.[index];
            return (
              <li key={field.id} className="space-y-3 rounded-xl border bg-muted/50 p-3">
                <div className="grid gap-3 md:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor={`fee-label-${index}`} className="text-xs">
                      Fee name
                    </Label>
                    <Input
                      id={`fee-label-${index}`}
                      {...register(`items.${index}.label` as const)}
                    />
                    {itemErrors?.label && (
                      <p role="alert" className="text-sm text-destructive">
                        {itemErrors.label.message}
                      </p>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor={`fee-amount-${index}`} className="text-xs">
                      Amount (₹)
                    </Label>
                    <Input
                      id={`fee-amount-${index}`}
                      type="number"
                      inputMode="numeric"
                      min={0}
                      step={1}
                      {...register(`items.${index}.amountInr` as const, { valueAsNumber: true })}
                    />
                    {itemErrors?.amountInr && (
                      <p role="alert" className="text-sm text-destructive">
                        {itemErrors.amountInr.message}
                      </p>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor={`fee-frequency-${index}`} className="text-xs">
                      How often
                    </Label>
                    <select
                      id={`fee-frequency-${index}`}
                      className={`${controlClass} min-h-11`}
                      {...register(`items.${index}.frequency` as const)}
                    >
                      {FEE_FREQUENCIES.map((frequency) => (
                        <option key={frequency} value={frequency}>
                          {FREQUENCY_LABELS[frequency]}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor={`fee-category-${index}`} className="text-xs">
                      Type
                    </Label>
                    <select
                      id={`fee-category-${index}`}
                      className={`${controlClass} min-h-11`}
                      {...register(`items.${index}.category` as const)}
                    >
                      {FEE_CATEGORIES.map((category) => (
                        <option key={category} value={category}>
                          {CATEGORY_LABELS[category]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor={`fee-note-${index}`} className="text-xs">
                    Note (optional)
                  </Label>
                  <Input
                    id={`fee-note-${index}`}
                    placeholder="Depends on distance"
                    {...register(`items.${index}.note` as const)}
                  />
                  {itemErrors?.note && (
                    <p role="alert" className="text-sm text-destructive">
                      {itemErrors.note.message}
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="flex min-h-11 items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      className="size-5"
                      {...register(`items.${index}.isOptional` as const)}
                    />{" "}
                    Optional service
                  </label>
                  <RowTools
                    index={index}
                    total={items.fields.length}
                    name={`fee ${index + 1}`}
                    onMove={(to) => items.move(index, to)}
                    onRemove={() => items.remove(index)}
                  />
                </div>
              </li>
            );
          })}
        </ul>

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={items.fields.length >= 20}
          onClick={() =>
            items.append({
              category: "other",
              label: "",
              amountInr: 0,
              frequency: "one_time",
              isOptional: false,
              note: "",
            })
          }
        >
          <Icon icon={Plus} size="sm" /> Add fee
        </Button>
        {errors.items?.message && (
          <p role="alert" className="text-sm text-destructive">
            {errors.items.message}
          </p>
        )}

        <SaveBar pending={pending} dirty={isDirty} status={status} label="Save fees" />
      </Panel>
    </form>
  );
}

function SyllabusForm({
  classId,
  defaults,
}: {
  classId: string;
  defaults: SyllabusInput["subjects"];
}) {
  const { pending, status, save } = useSaver();
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<SyllabusInput>({
    resolver: zodResolver(syllabusSchema),
    defaultValues: { subjects: defaults },
  });
  const subjects = useFieldArray({ control, name: "subjects" });

  const onSubmit = handleSubmit((values) =>
    save(values, (v) => saveSyllabusAction(classId, v), reset),
  );

  return (
    <form onSubmit={onSubmit} noValidate>
      <Panel title="Syllabus" description="Subjects and topics shown on the Syllabus page.">
        {subjects.fields.length === 0 && (
          <p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
            No subjects yet.
          </p>
        )}

        <ul className="space-y-4">
          {subjects.fields.map((field, index) => {
            const subjectErrors = errors.subjects?.[index];
            return (
              <li key={field.id} className="space-y-3 rounded-xl border bg-muted/50 p-3">
                <div className="space-y-1.5">
                  <Label htmlFor={`subject-${index}`} className="text-xs">
                    Subject
                  </Label>
                  <Input
                    id={`subject-${index}`}
                    {...register(`subjects.${index}.subject` as const)}
                  />
                  {subjectErrors?.subject && (
                    <p role="alert" className="text-sm text-destructive">
                      {subjectErrors.subject.message}
                    </p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor={`summary-${index}`} className="text-xs">
                    Short summary (optional)
                  </Label>
                  <Input
                    id={`summary-${index}`}
                    {...register(`subjects.${index}.summary` as const)}
                  />
                  {subjectErrors?.summary && (
                    <p role="alert" className="text-sm text-destructive">
                      {subjectErrors.summary.message}
                    </p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor={`topics-${index}`} className="text-xs">
                    Topics (one per line)
                  </Label>
                  <textarea
                    id={`topics-${index}`}
                    rows={4}
                    className={`${controlClass} min-h-24 py-2`}
                    {...register(`subjects.${index}.topics` as const)}
                  />
                  {subjectErrors?.topics && (
                    <p role="alert" className="text-sm text-destructive">
                      {subjectErrors.topics.message}
                    </p>
                  )}
                </div>
                <div className="flex justify-end">
                  <RowTools
                    index={index}
                    total={subjects.fields.length}
                    name={`subject ${index + 1}`}
                    onMove={(to) => subjects.move(index, to)}
                    onRemove={() => subjects.remove(index)}
                  />
                </div>
              </li>
            );
          })}
        </ul>

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={subjects.fields.length >= 15}
          onClick={() => subjects.append({ subject: "", summary: "", topics: "" })}
        >
          <Icon icon={Plus} size="sm" /> Add subject
        </Button>

        <SaveBar pending={pending} dirty={isDirty} status={status} label="Save syllabus" />
      </Panel>
    </form>
  );
}

interface ClassEditorProps {
  classId: string;
  details: ClassDetailsInput;
  fees: FeeItemsInput["items"];
  subjects: SyllabusInput["subjects"];
}

export function ClassEditor({ classId, details, fees, subjects }: ClassEditorProps) {
  return (
    <div className="space-y-6">
      <DetailsForm classId={classId} defaults={details} />
      <FeesForm classId={classId} defaults={fees} />
      <SyllabusForm classId={classId} defaults={subjects} />
    </div>
  );
}
