import { useForm } from '@tanstack/react-form'
import { useNavigate } from '@tanstack/react-router'
import { OctagonXIcon } from 'lucide-react'
import { z } from 'zod'
import { useUser, useUpdateProfileMutation } from '#/hooks/user'
import { getErrorMessage } from '#/api/client'
import { DatePicker } from '#/components/shared/DatePicker'
import { Alert, AlertDescription, AlertTitle } from '#/components/ui/alert'
import { Button } from '#/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '#/components/ui/card'
import { Field, FieldError, FieldGroup, FieldLabel } from '#/components/ui/field'
import { NativeSelect, NativeSelectOption } from '#/components/ui/native-select'

const BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']

const schema = z.object({
  dob: z.string().min(1, 'Date of birth is required'),
  bloodType: z.string().min(1, 'Blood type is required'),
  gender: z.string().min(1, 'Gender is required'),
})

export function OnboardingProfileForm() {
  const navigate = useNavigate()
  const { data: user } = useUser()
  const updateProfile = useUpdateProfileMutation()

  const form = useForm({
    defaultValues: { dob: '', bloodType: '', gender: '' },
    validators: { onChange: schema },
    onSubmit: async ({ value }) => {
      try {
        await updateProfile.mutateAsync({ name: user!.name, ...value })
        await navigate({ to: '/onboarding/done' })
      } catch {
        // error shown via updateProfile.isError
      }
    },
  })

  return (
    <Card className="bg-card border border-border shadow-lg">
      <CardHeader className="p-6">
        <CardTitle className="text-2xl text-foreground font-primary">Your health profile</CardTitle>
        <CardDescription className="text-base text-muted-foreground">
          This helps us personalise your experience. You can update these later.
        </CardDescription>
      </CardHeader>
      <CardContent className="p-6 pt-0 flex flex-col gap-5">
        {updateProfile.isError && (
          <Alert variant="destructive">
            <OctagonXIcon className="size-4" />
            <AlertTitle>Something went wrong</AlertTitle>
            <AlertDescription>{getErrorMessage(updateProfile.error)}</AlertDescription>
          </Alert>
        )}

        <form
          className="flex flex-col gap-5"
          onSubmit={(e) => { e.preventDefault(); e.stopPropagation(); form.handleSubmit() }}
          noValidate
        >
          <FieldGroup>
            <form.Field name="dob">
              {(field) => (
                <Field>
                  <FieldLabel htmlFor={field.name}>Date of birth</FieldLabel>
                  <DatePicker
                    id={field.name}
                    value={field.state.value}
                    onChange={(v) => field.handleChange(v)}
                    onBlur={field.handleBlur}
                    placeholder="Select your date of birth"
                    disableFuture
                  />
                  {field.state.meta.isTouched && field.state.meta.errors.length > 0 && (
                    <FieldError errors={field.state.meta.errors.map((e) => ({ message: e?.message ?? '' }))} />
                  )}
                </Field>
              )}
            </form.Field>

            <form.Field name="bloodType">
              {(field) => (
                <Field>
                  <FieldLabel htmlFor={field.name}>Blood type</FieldLabel>
                  <NativeSelect
                    id={field.name}
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    onBlur={field.handleBlur}
                    className="w-full [&_select]:h-11"
                  >
                    <NativeSelectOption value="" disabled>Select blood type</NativeSelectOption>
                    {BLOOD_TYPES.map((bt) => (
                      <NativeSelectOption key={bt} value={bt}>{bt}</NativeSelectOption>
                    ))}
                  </NativeSelect>
                  {field.state.meta.isTouched && field.state.meta.errors.length > 0 && (
                    <FieldError errors={field.state.meta.errors.map((e) => ({ message: e?.message ?? '' }))} />
                  )}
                </Field>
              )}
            </form.Field>

            <form.Field name="gender">
              {(field) => (
                <Field>
                  <FieldLabel htmlFor={field.name}>Gender</FieldLabel>
                  <NativeSelect
                    id={field.name}
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    onBlur={field.handleBlur}
                    className="w-full [&_select]:h-11"
                  >
                    <NativeSelectOption value="" disabled>Select gender</NativeSelectOption>
                    <NativeSelectOption value="male">Male</NativeSelectOption>
                    <NativeSelectOption value="female">Female</NativeSelectOption>
                    <NativeSelectOption value="other">Other</NativeSelectOption>
                    <NativeSelectOption value="prefer_not_to_say">Prefer not to say</NativeSelectOption>
                  </NativeSelect>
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
                {isSubmitting ? 'Saving…' : 'Continue'}
              </Button>
            )}
          </form.Subscribe>
        </form>
      </CardContent>
    </Card>
  )
}
