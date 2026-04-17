import { useForm } from '@tanstack/react-form'
import { useNavigate, Link } from '@tanstack/react-router'
import { Activity, OctagonXIcon } from 'lucide-react'
import { z } from 'zod'
import { useLoginMutation } from '#/hooks/auth'
import { getErrorMessage } from '#/api/client'
import { GoogleIcon } from '#/components/auth/GoogleIcon'
import { Alert, AlertDescription, AlertTitle } from '#/components/ui/alert'
import { Button, buttonVariants } from '#/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '#/components/ui/card'
import { Field, FieldError, FieldGroup, FieldLabel } from '#/components/ui/field'
import { Input } from '#/components/ui/input'
import { cn } from '#/lib/utils'

const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
})

export function LoginForm() {
  const navigate = useNavigate()
  const loginMutation = useLoginMutation()

  const form = useForm({
    defaultValues: { email: '', password: '' },
    validators: { onChange: loginSchema },
    onSubmit: async ({ value }) => {
      try {
        const { user } = await loginMutation.mutateAsync(value)
        await navigate({ to: user.isOnboarded ? '/sessions' : '/onboarding/profile' })
      } catch {
        // error shown via loginMutation.isError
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
        <p className="text-base mt-2 text-muted-foreground">Sign in to access your health data</p>
      </div>

      <Card className="bg-card border border-border shadow-lg">
        <CardHeader className="p-6">
          <CardTitle className="text-2xl text-foreground font-primary">Login</CardTitle>
          <CardDescription className="text-base text-muted-foreground">
            Enter your credentials to continue
          </CardDescription>
        </CardHeader>
        <CardContent className="p-6 pt-0 flex flex-col gap-4">
          {loginMutation.isError && (
            <Alert variant="destructive">
              <OctagonXIcon className="size-4" />
              <AlertTitle>Sign in failed</AlertTitle>
              <AlertDescription>{getErrorMessage(loginMutation.error)}</AlertDescription>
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
                    <div className="flex items-center justify-between">
                      <FieldLabel htmlFor={field.name}>Password</FieldLabel>
                      <Link to="/forgot-password" className="text-xs text-primary hover:underline">
                        Forgot password?
                      </Link>
                    </div>
                    <Input
                      id={field.name}
                      type="password"
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                      onBlur={field.handleBlur}
                      placeholder="••••••••"
                      autoComplete="current-password"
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
                  {isSubmitting ? 'Signing in…' : 'Sign In'}
                </Button>
              )}
            </form.Subscribe>
          </form>

          <p className="text-center text-sm text-muted-foreground mt-2">
            Don&apos;t have an account?{' '}
            <Link to="/signup" className={cn(buttonVariants({ variant: 'link' }), 'p-0 h-auto')}>
              Register here
            </Link>
          </p>
        </CardContent>
      </Card>
    </>
  )
}
