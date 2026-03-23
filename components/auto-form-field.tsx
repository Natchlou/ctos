"use client"

import { Controller, Control, FieldValues, Path } from "react-hook-form"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"

export type FieldOption = { label: string; value: string }

export type FieldConfig<T extends FieldValues> = {
  name: Path<T>
  label: string
  description?: string
  placeholder?: string
  type?:
    | "text"
    | "email"
    | "password"
    | "number"
    | "textarea"
    | "select"
    | "checkbox"
    | "switch"
  options?: FieldOption[]
  disabled?: boolean
  className?: string
}

type Props<T extends FieldValues> = {
  control: Control<T, any>
  field: FieldConfig<T>
}

export function AutoFormField<T extends FieldValues>({ control, field }: Props<T>) {
  const id = String(field.name)
  const isHorizontal = field.type === "checkbox" || field.type === "switch"

  return (
    <Controller
      control={control}
      name={field.name}
      render={({ field: f, fieldState }) => (
        <Field
          orientation={isHorizontal ? "horizontal" : "vertical"}
          className={cn(field.className)}
        >
          {field.type === "checkbox" && (
            <>
              <Checkbox
                id={id}
                checked={f.value}
                onCheckedChange={f.onChange}
                disabled={field.disabled}
                aria-invalid={!!fieldState.error}
              />
              <FieldLabel htmlFor={id}>{field.label}</FieldLabel>
            </>
          )}

          {field.type === "switch" && (
            <>
              <Switch
                id={id}
                checked={f.value}
                onCheckedChange={f.onChange}
                disabled={field.disabled}
                aria-invalid={!!fieldState.error}
              />
              <FieldLabel htmlFor={id}>{field.label}</FieldLabel>
            </>
          )}

          {!isHorizontal && (
            <>
              <FieldLabel htmlFor={id}>{field.label}</FieldLabel>

              {field.type === "textarea" ? (
                <Textarea
                  id={id}
                  placeholder={field.placeholder}
                  disabled={field.disabled}
                  aria-invalid={!!fieldState.error}
                  {...f}
                />
              ) : field.type === "select" ? (
                <Select
                  onValueChange={f.onChange}
                  value={f.value}
                  disabled={field.disabled}
                >
                  <SelectTrigger id={id} aria-invalid={!!fieldState.error}>
                    <SelectValue placeholder={field.placeholder ?? "Sélectionner..."} />
                  </SelectTrigger>
                  <SelectContent>
                    {field.options?.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : (
                <Input
                  id={id}
                  type={field.type ?? "text"}
                  placeholder={field.placeholder}
                  disabled={field.disabled}
                  aria-invalid={!!fieldState.error}
                  {...f}
                />
              )}
            </>
          )}

          {field.description && !fieldState.error && (
            <FieldDescription>{field.description}</FieldDescription>
          )}
          {fieldState.error && (
            <FieldError>{fieldState.error.message}</FieldError>
          )}
        </Field>
      )}
    />
  )
}