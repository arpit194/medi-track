import { useForm } from '@tanstack/react-form'
import { useNavigate, useSearch, Link } from '@tanstack/react-router'
import { OctagonXIcon } from 'lucide-react'
import { z } from 'zod'
import { useResetPasswordMutation } from '#/hooks/auth'
import { getErrorMessage } from '#/api/client'
import { Alert, AlertDescription, AlertTitle } from '#/components/ui/alert'
import { Button, buttonVariants } from '#/components/ui/button'
import { Field, FieldError, FieldGroup, FieldLabel } from '#/components/ui/field'
import { Input } from '#/components/ui/input'
import { cn } from '#/lib/utils'

const schema = z.object({
  password: z.string().min(8, 'Password must be at least 8 characters'),
})

export function ResetPasswordForm({ token }: { token: string }) {
  const navigate = useNavigate()
  const mutation = useResetPasswordMutation()

  const form = useForm({
    defaultValues: { password: '' },
    validators: { onChange: schema },
    onSubmit: async ({ value }) => {
      try {
        await mutation.mutateAsync({ token, password: value.password })
        await navigate({ to: '/login' })
      } catch {
        // error shown via mutation.isError
      }
    },
  })

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1 text-center">
        <h1 className="text-2xl font-bold text-foreground font-primary">Set new password</h1>
        <p className="text-sm text-muted-foreground">Enter your new password below.</p>
      </div>

      <form
        className="flex flex-col gap-5"
        onSubmit={(e) => { e.preventDefault(); e.stopPropagation(); form.handleSubmit() }}
        noValidate
      >
        {mutation.isError && (
          <Alert variant="destructive">
            <OctagonXIcon className="size-4" />
            <AlertTitle>Reset failed</AlertTitle>
            <AlertDescription>{getErrorMessage(mutation.error)}</AlertDescription>
          </Alert>
        )}

        <FieldGroup>
          <form.Field name="password">
            {(field) => (
              <Field>
                <FieldLabel htmlFor={field.name}>New password</FieldLabel>
                <Input
                  id={field.name}
                  type="password"
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                  onBlur={field.handleBlur}
                  placeholder="Min. 8 characters"
                  autoComplete="new-password"
                  className="h-11"
                />
                {field.state.meta.isTouched && field.state.meta.errors.length > 0 && (
                  <FieldError errors={field.state.meta.errors.map((e) => ({ message: e?.message ?? '' }))} />
                )}
              </Field>
            )}
          </form.Field>
        </FieldGroup>

        <form.Subscribe selector={(s) => [s.canSubmit, s.isSubmitting]}>
          {([canSubmit, isSubmitting]) => (
            <Button type="submit" size="lg" className="w-full" disabled={!canSubmit || !!isSubmitting}>
              {isSubmitting ? 'Updating…' : 'Update password'}
            </Button>
          )}
        </form.Subscribe>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        <Link to="/login" className={cn(buttonVariants({ variant: 'link' }), 'p-0 h-auto')}>
          Back to sign in
        </Link>
      </p>
    </div>
  )
}
