"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowDown, ArrowUp, CornerDownRight, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { type ReactNode, useState, useTransition } from "react";
import {
  type Control,
  type FieldErrors,
  useFieldArray,
  useForm,
  type UseFormRegister,
  type UseFormRegisterReturn,
} from "react-hook-form";
import { Icon } from "@/components/icon";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { NavFormItem } from "@/lib/nav/tree";
import { type NavigationInput, navigationSchema } from "@/lib/validation/navigation";
import { saveNavigationAction } from "./actions";

interface RowFieldsProps {
  itemName: string;
  label: UseFormRegisterReturn;
  href: UseFormRegisterReturn;
  visible: UseFormRegisterReturn;
  newTab: UseFormRegisterReturn;
  labelError?: string;
  hrefError?: string;
  listId: string;
  isFirst: boolean;
  isLast: boolean;
  onUp: () => void;
  onDown: () => void;
  onRemove: () => void;
  nested?: boolean;
  extra?: ReactNode;
}

function RowFields({
  itemName,
  label,
  href,
  visible,
  newTab,
  labelError,
  hrefError,
  listId,
  isFirst,
  isLast,
  onUp,
  onDown,
  onRemove,
  nested,
  extra,
}: RowFieldsProps) {
  const name = itemName || "item";
  return (
    <div className="space-y-3 rounded-xl border bg-card p-3">
      <div className="grid gap-2 md:grid-cols-2">
        <div className="space-y-1">
          <Input aria-label={`Label for ${name}`} placeholder="Label" {...label} />
          {labelError && (
            <p role="alert" className="text-sm text-destructive">
              {labelError}
            </p>
          )}
        </div>
        <div className="space-y-1">
          <Input
            aria-label={`Link for ${name}`}
            placeholder="/page or https://..."
            list={listId}
            {...href}
          />
          {hrefError && (
            <p role="alert" className="text-sm text-destructive">
              {hrefError}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
        <label className="flex min-h-11 items-center gap-2 text-sm">
          <input type="checkbox" className="size-5" {...visible} /> Visible
        </label>
        <label className="flex min-h-11 items-center gap-2 text-sm">
          <input type="checkbox" className="size-5" {...newTab} /> Open in new tab
        </label>

        <div className="ml-auto flex items-center gap-1">
          {extra}
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="size-11"
            aria-label={`Move ${name} up`}
            disabled={isFirst}
            onClick={onUp}
          >
            <Icon icon={ArrowUp} />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="size-11"
            aria-label={`Move ${name} down`}
            disabled={isLast}
            onClick={onDown}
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
      </div>
      {nested && <span className="sr-only">Sub-item</span>}
    </div>
  );
}

interface ChildListProps {
  control: Control<NavigationInput>;
  register: UseFormRegister<NavigationInput>;
  errors: FieldErrors<NavigationInput>;
  index: number;
  parentLabel: string;
  listId: string;
}

function ChildList({ control, register, errors, index, parentLabel, listId }: ChildListProps) {
  const children = useFieldArray({ control, name: `items.${index}.children` as const });

  return (
    <div className="mt-3 ml-4 space-y-3 border-l-2 pl-4 md:ml-8">
      {children.fields.map((field, childIndex) => (
        <div key={field.id} className="flex gap-2">
          <Icon icon={CornerDownRight} className="mt-4 hidden text-muted-foreground sm:block" />
          <div className="flex-1">
            <RowFields
              nested
              itemName={`sub-item ${childIndex + 1} of ${parentLabel || "menu item"}`}
              label={register(`items.${index}.children.${childIndex}.label` as const)}
              href={register(`items.${index}.children.${childIndex}.href` as const)}
              visible={register(`items.${index}.children.${childIndex}.isVisible` as const)}
              newTab={register(`items.${index}.children.${childIndex}.opensInNewTab` as const)}
              labelError={errors.items?.[index]?.children?.[childIndex]?.label?.message}
              hrefError={errors.items?.[index]?.children?.[childIndex]?.href?.message}
              listId={listId}
              isFirst={childIndex === 0}
              isLast={childIndex === children.fields.length - 1}
              onUp={() => children.move(childIndex, childIndex - 1)}
              onDown={() => children.move(childIndex, childIndex + 1)}
              onRemove={() => children.remove(childIndex)}
            />
          </div>
        </div>
      ))}
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={children.fields.length >= 8}
        onClick={() =>
          children.append({ label: "", href: "/", isVisible: true, opensInNewTab: false })
        }
      >
        <Icon icon={Plus} size="sm" /> Add sub-item
      </Button>
    </div>
  );
}

interface NavMenuEditorProps {
  menu: "header" | "footer";
  title: string;
  description: string;
  defaults: NavFormItem[];
  suggestions: { href: string; title: string }[];
  allowChildren: boolean;
}

export function NavMenuEditor({
  menu,
  title,
  description,
  defaults,
  suggestions,
  allowChildren,
}: NavMenuEditorProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [status, setStatus] = useState<{ type: "error" | "success"; text: string } | null>(null);
  const listId = `href-options-${menu}`;

  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isDirty },
  } = useForm<NavigationInput>({
    resolver: zodResolver(navigationSchema),
    defaultValues: { menu, items: defaults },
  });

  const items = useFieldArray({ control, name: "items" });
  const watched = watch("items");

  const onSubmit = handleSubmit((values) => {
    setStatus(null);
    startTransition(async () => {
      const result = await saveNavigationAction(values);
      if (!result.ok) return setStatus({ type: "error", text: result.error });
      setStatus({ type: "success", text: "Saved. The public site is updated." });
      reset(values);
      router.refresh();
    });
  });

  return (
    <Card className="shadow-soft">
      <CardHeader>
        <CardTitle className="font-display text-xl">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} noValidate className="space-y-4">
          <datalist id={listId}>
            {suggestions.map((s) => (
              <option key={s.href} value={s.href}>
                {s.title}
              </option>
            ))}
          </datalist>

          {items.fields.length === 0 && (
            <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
              This menu is empty. Add your first link below.
            </p>
          )}

          <ul className="space-y-4">
            {items.fields.map((field, index) => {
              const label = watched?.[index]?.label ?? "";
              return (
                <li key={field.id}>
                  <RowFields
                    itemName={label || `item ${index + 1}`}
                    label={register(`items.${index}.label` as const)}
                    href={register(`items.${index}.href` as const)}
                    visible={register(`items.${index}.isVisible` as const)}
                    newTab={register(`items.${index}.opensInNewTab` as const)}
                    labelError={errors.items?.[index]?.label?.message}
                    hrefError={errors.items?.[index]?.href?.message}
                    listId={listId}
                    isFirst={index === 0}
                    isLast={index === items.fields.length - 1}
                    onUp={() => items.move(index, index - 1)}
                    onDown={() => items.move(index, index + 1)}
                    onRemove={() => items.remove(index)}
                  />
                  {allowChildren && (
                    <ChildList
                      control={control}
                      register={register}
                      errors={errors}
                      index={index}
                      parentLabel={label}
                      listId={listId}
                    />
                  )}
                </li>
              );
            })}
          </ul>

          {errors.items?.message && (
            <p role="alert" className="text-sm text-destructive">
              {errors.items.message}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              disabled={items.fields.length >= 12}
              onClick={() =>
                items.append({
                  label: "",
                  href: "/",
                  isVisible: true,
                  opensInNewTab: false,
                  children: [],
                })
              }
            >
              <Icon icon={Plus} size="sm" /> Add link
            </Button>
            <Button type="submit" disabled={pending || !isDirty}>
              {pending ? "Saving..." : `Save ${menu} menu`}
            </Button>
            {status && (
              <p
                role={status.type === "error" ? "alert" : "status"}
                className={
                  status.type === "error" ? "text-sm text-destructive" : "text-sm text-teal"
                }
              >
                {status.text}
              </p>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
