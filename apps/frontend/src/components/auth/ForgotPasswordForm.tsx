import { useState } from 'react'
import { useForm } from '@tanstack/react-form'
import { Link } from '@tanstack/react-router'
import { OctagonXIcon, CheckCircleIcon } from 'lucide-react'
import { z } from 'zod'
import { useForgotPasswordMutation } from '#/hooks/auth'
import { getErrorMessage } from '#/api/client'
import { Alert, AlertDescription, AlertTitle } from '#/components/ui/alert'
import { Button, buttonVariants } from '#/components/ui/button'
import { Field, FieldError, FieldGroup, FieldLabel } from '#/components/ui/field'
import { Input } from '#/components/ui/input'
import { cn } from '#/lib/utils'

const schema = z.object({
  email: z.string().min(1, 'Email is required').email('Enter a valid email'),
})

export function ForgotPasswordForm() {
  const [sent, setSent] = useState(false)
  const mutation = useForgotPasswordMutation()

  const form = useForm({
    defaultValues: { email: '' },
    validators: { onChange: schema },
    onSubmit: async ({ value }) => {
      try {
        await mutation.mutateAsync(value)
        setSent(true)
      } catch {
        // error shown via mutation.isError
      }
    },
  })

  if (sent) {
    return (
      <div className="flex flex-col gap-6">
        <Alert>
          <CheckCircleIcon className="size-4 text-primary" />
          <AlertTitle>Check your email</AlertTitle>
          <AlertDescription>
            If that address is registered, a reset link is on its way. Check your spam folder if you don&apos;t see it.
          </AlertDescription>
        </Alert>
        <Link to="/login" className={cn(buttonVariants({ variant: 'outline' }), 'w-full')}>
          Back to sign in
        </Link>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1 text-center">
        <h1 className="text-2xl font-bold text-foreground font-primary">Forgot password?</h1>
        <p className="text-sm text-muted-foreground">
          Enter your email and we&apos;ll send you a reset link.
        </p>
      </div>

      <form
        className="flex flex-col gap-5"
        onSubmit={(e) => { e.preventDefault(); e.stopPropagation(); form.handleSubmit() }}
        noValidate
      >
        {mutation.isError && (
          <Alert variant="destructive">
            <OctagonXIcon className="size-4" />
            <AlertTitle>Something went wrong</AlertTitle>
            <AlertDescription>{getErrorMessage(mutation.error)}</AlertDescription>
          </Alert>
        )}

        <FieldGroup>
          <form.Field name="email">
            {(field) => (
              <Field>
                <FieldLabel htmlFor={field.name}>Email</FieldLabel>
                <Input
                  id={field.name}
                  type="email"
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                  onBlur={field.handleBlur}
                  placeholder="you@example.com"
                  autoComplete="email"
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
              {isSubmitting ? 'Sending…' : 'Send reset link'}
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
