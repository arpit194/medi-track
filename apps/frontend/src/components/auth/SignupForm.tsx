import { useForm } from '@tanstack/react-form'
import { useNavigate, Link } from '@tanstack/react-router'
import { Activity, OctagonXIcon } from 'lucide-react'
import { z } from 'zod'
import { useSignupMutation } from '#/hooks/auth'
import { getErrorMessage } from '#/api/client'
import { GoogleIcon } from '#/components/auth/GoogleIcon'
import { Alert, AlertDescription, AlertTitle } from '#/components/ui/alert'
import { Button, buttonVariants } from '#/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '#/components/ui/card'
import { Field, FieldError, FieldGroup, FieldLabel } from '#/components/ui/field'
import { Input } from '#/components/ui/input'
import { cn } from '#/lib/utils'

const signupSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().min(1, 'Email is required').email('Enter a valid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string().min(1, 'Please confirm your password'),
}).refine((d) => d.password === d.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
})

export function SignupForm() {
  const navigate = useNavigate()
  const signupMutation = useSignupMutation()

  const form = useForm({
    defaultValues: { name: '', email: '', password: '', confirmPassword: '' },
    validators: { onChange: signupSchema },
    onSubmit: async ({ value }) => {
      try {
        await signupMutation.mutateAsync({ name: value.name, email: value.email, password: value.password })
        await navigate({ to: '/onboarding/profile' })
      } catch {
        // error shown via signupMutation.isError
      }
    },
  })

  return (
    <>
      <div className="text-center mb-8">
        <div className="flex items-center justify-center mb-4">
          <Activity className="h-12 w-12 text-primary" />
        </div>
        <h1 className="text-4xl font-bold tracking-tight text-foreground font-primary">MediTrack</h1>
        <p className="text-base mt-2 text-muted-foreground">Create your account to get started</p>
      </div>

      <Card className="bg-card border border-border shadow-lg">
        <CardHeader className="p-6">
          <CardTitle className="text-2xl text-foreground font-primary">Register</CardTitle>
          <CardDescription className="text-base text-muted-foreground">
            Create a new account to track your health
          </CardDescription>
        </CardHeader>
        <CardContent className="p-6 pt-0 flex flex-col gap-4">
          {signupMutation.isError && (
            <Alert variant="destructive">
              <OctagonXIcon className="size-4" />
              <AlertTitle>Sign up failed</AlertTitle>
              <AlertDescription>{getErrorMessage(signupMutation.error)}</AlertDescription>
            </Alert>
          )}

          <Button type="button" variant="outline" className="w-full gap-2 py-5">
            <GoogleIcon />
            Continue with Google
          </Button>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="px-2 bg-card text-muted-foreground">or</span>
            </div>
          </div>

          <form
            className="flex flex-col gap-4"
            onSubmit={(e) => { e.preventDefault(); e.stopPropagation(); form.handleSubmit() }}
            noValidate
          >
            <FieldGroup>
              <form.Field name="name">
                {(field) => (
                  <Field>
                    <FieldLabel htmlFor={field.name}>Full Name</FieldLabel>
                    <Input
                      id={field.name}
                      type="text"
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                      onBlur={field.handleBlur}
                      placeholder="Jane Smith"
                      autoComplete="name"
                      className="h-11 mt-1"
                    />
                    {field.state.meta.isTouched && field.state.meta.errors.length > 0 && (
                      <FieldError errors={field.state.meta.errors.map((e) => ({ message: e?.message ?? '' }))} />
                    )}
                  </Field>
                )}
              </form.Field>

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
                      placeholder="your@email.com"
                      autoComplete="email"
                      className="h-11 mt-1"
                    />
                    {field.state.meta.isTouched && field.state.meta.errors.length > 0 && (
                      <FieldError errors={field.state.meta.errors.map((e) => ({ message: e?.message ?? '' }))} />
                    )}
                  </Field>
                )}
              </form.Field>

              <form.Field name="password">
                {(field) => (
                  <Field>
                    <FieldLabel htmlFor={field.name}>Password</FieldLabel>
                    <Input
                      id={field.name}
                      type="password"
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                      onBlur={field.handleBlur}
                      placeholder="Min. 8 characters"
                      autoComplete="new-password"
                      className="h-11 mt-1"
                    />
                    {field.state.meta.isTouched && field.state.meta.errors.length > 0 && (
                      <FieldError errors={field.state.meta.errors.map((e) => ({ message: e?.message ?? '' }))} />
                    )}
                  </Field>
                )}
              </form.Field>

              <form.Field name="confirmPassword">
                {(field) => (
                  <Field>
                    <FieldLabel htmlFor={field.name}>Confirm Password</FieldLabel>
                    <Input
                      id={field.name}
                      type="password"
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                      onBlur={field.handleBlur}
                      placeholder="••••••••"
                      autoComplete="new-password"
                      className="h-11 mt-1"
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
                <Button type="submit" className="w-full" disabled={!canSubmit || !!isSubmitting}>
                  {isSubmitting ? 'Creating account…' : 'Create Account'}
                </Button>
              )}
            </form.Subscribe>
          </form>

          <p className="text-center text-sm text-muted-foreground mt-2">
            Already have an account?{' '}
            <Link to="/login" className={cn(buttonVariants({ variant: 'link' }), 'p-0 h-auto')}>
              Sign in here
            </Link>
          </p>
        </CardContent>
      </Card>
    </>
  )
}
