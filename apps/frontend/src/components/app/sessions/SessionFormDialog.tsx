import { useForm } from '@tanstack/react-form'
import { z } from 'zod'
import type { Session } from '@medi-track/types'
import { useCreateSessionMutation, useUpdateSessionMutation } from '#/hooks/sessions'
import { getErrorMessage } from '#/api/client'
import { Button } from '#/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '#/components/ui/dialog'
import { Field, FieldError, FieldGroup, FieldLabel } from '#/components/ui/field'
import { Input } from '#/components/ui/input'
import { Textarea } from '#/components/ui/textarea'

const sessionSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string(),
})

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  session?: Session
}

export function SessionFormDialog({ open, onOpenChange, session }: Props) {
  const isEditing = !!session
  const createMutation = useCreateSessionMutation()
  const updateMutation = useUpdateSessionMutation()
  const isPending = createMutation.isPending || updateMutation.isPending
  const error = createMutation.error ?? updateMutation.error

  const form = useForm({
    defaultValues: {
      name: session?.name ?? '',
      description: session?.description ?? '',
    },
    validators: { onChange: sessionSchema },
    onSubmit: async ({ value }) => {
      try {
        const body = { name: value.name, description: value.description || undefined }
        if (isEditing) {
          await updateMutation.mutateAsync({ id: session.id, body })
        } else {
          await createMutation.mutateAsync(body)
        }
        onOpenChange(false)
        form.reset()
      } catch {
        // error shown via mutation.error
      }
    },
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Edit session' : 'New session'}</DialogTitle>
        </DialogHeader>

        <form
          onSubmit={(e) => { e.preventDefault(); e.stopPropagation(); void form.handleSubmit() }}
          noValidate
          className="flex flex-col gap-4"
        >
          <FieldGroup>
            <form.Field name="name">
              {(field) => (
                <Field>
                  <FieldLabel htmlFor={field.name}>Name</FieldLabel>
                  <Input
                    id={field.name}
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    onBlur={field.handleBlur}
                    placeholder="e.g. Annual check-up 2025"
                    disabled={isPending}
                  />
                  {field.state.meta.isTouched && (
                    <FieldError errors={field.state.meta.errors.map((e) => ({ message: (e && typeof e === 'object' && 'message' in e) ? String((e as { message: unknown }).message) : '' }))} />
                  )}
                </Field>
              )}
            </form.Field>

            <form.Field name="description">
              {(field) => (
                <Field>
                  <FieldLabel htmlFor={field.name}>Description <span className="text-muted-foreground font-normal">(optional)</span></FieldLabel>
                  <Textarea
                    id={field.name}
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    onBlur={field.handleBlur}
                    placeholder="What kind of reports will you add here?"
                    rows={3}
                    disabled={isPending}
                  />
                </Field>
              )}
            </form.Field>
          </FieldGroup>

          {error && (
            <p className="text-sm text-destructive">{getErrorMessage(error)}</p>
          )}

          <DialogFooter>
            <Button type="submit" disabled={isPending}>
              {isPending ? 'Saving…' : isEditing ? 'Save changes' : 'Create session'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
