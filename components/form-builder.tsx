"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, DefaultValues, FieldValues, Resolver } from "react-hook-form"
import { ZodType } from "zod"
import { Button } from "@/components/ui/button"
import { FieldGroup, FieldSet } from "@/components/ui/field"
import { Loader2 } from "lucide-react"
import { AutoFormField, FieldConfig } from "./auto-form-field"
import { ActionState, useFormAction } from "@/hooks/use-form-action"
import { cn } from "@/lib/utils"

type FormBuilderProps<T extends FieldValues, TData = unknown> = {
  schema: ZodType<any>
  defaultValues: DefaultValues<T>
  fields: FieldConfig<T>[]
  action: (values: T) => Promise<ActionState<TData>>

  onSuccess?: (data: TData) => void
  onError?: (error: string) => void

  submitLabel?: string
  successMessage?: string
  errorMessage?: string

  legend?: string
  description?: string
  className?: string
}

export function FormBuilder<T extends FieldValues, TData = unknown>({
  schema,
  defaultValues,
  fields,
  action,
  onSuccess,
  onError,
  submitLabel = "Enregistrer",
  successMessage,
  errorMessage,
  legend,
  description,
  className,
}: FormBuilderProps<T, TData>) {
  const form = useForm<T>({
    resolver: zodResolver(schema) as Resolver<T>,
    defaultValues,
  })

  const { onSubmit, isPending } = useFormAction(action, {
    form,
    onSuccess,
    onError,
    successMessage,
    errorMessage,
  })

  return (
    <form onSubmit={onSubmit} className={cn("space-y-6", className)}>
      <FieldSet>
        {legend && <legend className="text-sm font-medium">{legend}</legend>}
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
        <FieldGroup>
          {fields.map((field) => (
            <AutoFormField key={String(field.name)} control={form.control} field={field} />
          ))}
        </FieldGroup>
      </FieldSet>

      <Button type="submit" disabled={isPending}>
        {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {submitLabel}
      </Button>
    </form>
  )
}