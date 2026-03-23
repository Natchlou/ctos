import { useCallback, useState, useTransition } from "react"
import { UseFormReturn } from "react-hook-form"
import { toast } from "sonner"

export type ActionState<T = unknown> =
  | { success: true; data: T }
  | { success: false; error: string; fieldErrors?: Record<string, string[]> }

type UseFormActionOptions<TData> = {
  form: UseFormReturn<any>
  onSuccess?: (data: TData) => void
  onError?: (error: string) => void
  successMessage?: string
  errorMessage?: string
}

export function useFormAction<TData = unknown>(
  action: (values: any) => Promise<ActionState<TData>>,
  options: UseFormActionOptions<TData>
) {
  const { form, onSuccess, onError, successMessage, errorMessage } = options
  const [isPending, startTransition] = useTransition()
  const [result, setResult] = useState<ActionState<TData> | null>(null)

  const handleSubmit = useCallback(
    (values: any) => {
      startTransition(async () => {
        const res = await action(values)
        setResult(res)

        if (res.success) {
          successMessage && toast.success(successMessage)
          onSuccess?.(res.data)
        } else {
          // Applique les erreurs de champs si disponibles
          if (res.fieldErrors) {
            Object.entries(res.fieldErrors).forEach(([field, errors]) => {
              form.setError(field as any, {
                message: errors[0],
              })
            })
          }
          const msg = errorMessage ?? res.error
          toast.error(msg)
          onError?.(res.error)
        }
      })
    },
    [action, form, onSuccess, onError, successMessage, errorMessage]
  )

  return {
    onSubmit: form.handleSubmit(handleSubmit),
    isPending,
    result,
  }
}