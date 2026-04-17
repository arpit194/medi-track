import { useForm } from '@tanstack/react-form'
import { z } from 'zod'
import { OctagonXIcon, CheckCircle2Icon } from 'lucide-react'
import { useUser, useUpdateProfileMutation, useChangePasswordMutation } from '#/hooks/user'
import { getErrorMessage } from '#/api/client'
import { Alert, AlertDescription, AlertTitle } from '#/components/ui/alert'
import { Button } from '#/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '#/components/ui/card'
import { Field, FieldError, FieldGroup, FieldLabel } from '#/components/ui/field'
import { Input } from '#/components/ui/input'
import { NativeSelect, NativeSelectOption } from '#/components/ui/native-select'
import { Separator } from '#/components/ui/separator'
import { DatePicker } from '#/components/shared/DatePicker'

const BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']

const profileSchema = z.object({
  name: z.string().min(1, 'Please enter your name.'),
  dob: z.string().min(1, 'Please enter your date of birth.'),
  bloodType: z.string().min(1, 'Please select your blood type.'),
  gender: z.string().min(1, 'Please select your gender.'),
})

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Please enter your current password.'),
    newPassword: z.string().min(8, 'New password must be at least 8 characters.'),
    confirmPassword: z.string().min(1, 'Please confirm your new password.'),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  })

function PersonalDetailsForm() {
  const { data: user } = useUser()
  const mutation = useUpdateProfileMutation()

  const form = useForm({
    defaultValues: {
      name: user?.name ?? '',
      dob: user?.dob ?? '',
      bloodType: user?.bloodType ?? '',
      gender: user?.gender ?? '',
    },
    validators: { onChange: profileSchema },
    onSubmit: async ({ value }) => {
      try {
        await mutation.mutateAsync(value)
      } catch {
        // shown via mutation.isError
      }
    },
  })

  return (
    <Card>
      <CardHeader>
        <CardTitle>Personal details</CardTitle>
        <CardDescription>Update your name and health profile information.</CardDescription>
      </CardHeader>
      <CardContent>
        <form
          className="flex flex-col gap-5"
          onSubmit={(e) => { e.preventDefault(); e.stopPropagation(); void form.handleSubmit() }}
          noValidate
        >
          {mutation.isError && (
            <Alert variant="destructive">
              <OctagonXIcon className="size-4" />
              <AlertTitle>Something went wrong</AlertTitle>
              <AlertDescription>{getErrorMessage(mutation.error)}</AlertDescription>
            </Alert>
          )}

          {mutation.isSuccess && (
            <Alert>
              <CheckCircle2Icon className="size-4 text-primary" />
              <AlertTitle>Saved</AlertTitle>
              <AlertDescription>Your profile has been updated.</AlertDescription>
            </Alert>
          )}

          <FieldGroup>
            <form.Field name="name">
              {(field) => (
                <Field>
                  <FieldLabel htmlFor={field.name}>Full name</FieldLabel>
                  <Input
                    id={field.name}
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    onBlur={field.handleBlur}
                    placeholder="Your full name"
                  />
                  {field.state.meta.isTouched && field.state.meta.errors.length > 0 && (
                    <FieldError errors={field.state.meta.errors.map((e) => ({ message: e?.message ?? '' }))} />
                  )}
                </Field>
              )}
            </form.Field>

            <form.Field name="dob">
              {(field) => (
                <Field>
                  <FieldLabel htmlFor={field.name}>Date of birth</FieldLabel>
                  <DatePicker
                    id={field.name}
                    value={field.state.value}
                    onChange={field.handleChange}
                    onBlur={field.handleBlur}
                    placeholder="Select date of birth"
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
                    className="w-full"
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
                    className="w-full"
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
              <Button type="submit" disabled={!canSubmit || !!isSubmitting} className="self-start">
                {isSubmitting ? 'Saving…' : 'Save changes'}
              </Button>
            )}
          </form.Subscribe>
        </form>
      </CardContent>
    </Card>
  )
}

function ChangePasswordForm() {
  const mutation = useChangePasswordMutation()

  const form = useForm({
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
    validators: { onChange: passwordSchema },
    onSubmit: async ({ value }) => {
      try {
        await mutation.mutateAsync({
          currentPassword: value.currentPassword,
          newPassword: value.newPassword,
        })
        form.reset()
      } catch {
        // shown via mutation.isError
      }
    },
  })

  return (
    <Card>
      <CardHeader>
        <CardTitle>Change password</CardTitle>
        <CardDescription>Choose a strong password you don't use elsewhere.</CardDescription>
      </CardHeader>
      <CardContent>
        <form
          className="flex flex-col gap-5"
          onSubmit={(e) => { e.preventDefault(); e.stopPropagation(); void form.handleSubmit() }}
          noValidate
        >
          {mutation.isError && (
            <Alert variant="destructive">
              <OctagonXIcon className="size-4" />
              <AlertTitle>Couldn't update password</AlertTitle>
              <AlertDescription>{getErrorMessage(mutation.error)}</AlertDescription>
            </Alert>
          )}

          {mutation.isSuccess && (
            <Alert>
              <CheckCircle2Icon className="size-4 text-primary" />
              <AlertTitle>Password updated</AlertTitle>
              <AlertDescription>Your password has been changed successfully.</AlertDescription>
            </Alert>
          )}

          <FieldGroup>
            <form.Field name="currentPassword">
              {(field) => (
                <Field>
                  <FieldLabel htmlFor={field.name}>Current password</FieldLabel>
                  <Input
                    id={field.name}
                    type="password"
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    onBlur={field.handleBlur}
                    autoComplete="current-password"
                  />
                  {field.state.meta.isTouched && field.state.meta.errors.length > 0 && (
                    <FieldError errors={field.state.meta.errors.map((e) => ({ message: e?.message ?? '' }))} />
                  )}
                </Field>
              )}
            </form.Field>

            <form.Field name="newPassword">
              {(field) => (
                <Field>
                  <FieldLabel htmlFor={field.name}>New password</FieldLabel>
                  <Input
                    id={field.name}
                    type="password"
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    onBlur={field.handleBlur}
                    autoComplete="new-password"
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
                  <FieldLabel htmlFor={field.name}>Confirm new password</FieldLabel>
                  <Input
                    id={field.name}
                    type="password"
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    onBlur={field.handleBlur}
                    autoComplete="new-password"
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
              <Button type="submit" disabled={!canSubmit || !!isSubmitting} className="self-start">
                {isSubmitting ? 'Updating…' : 'Update password'}
              </Button>
            )}
          </form.Subscribe>
        </form>
      </CardContent>
    </Card>
  )
}

export function ProfilePage() {
  const { data: user } = useUser()

  return (
    <div className="flex flex-1 flex-col w-full max-w-2xl mx-auto p-4 md:p-6 gap-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground font-primary">Profile</h2>
        {user && (
          <p className="text-sm text-muted-foreground mt-0.5">{user.email}</p>
        )}
      </div>

      <Separator />

      <PersonalDetailsForm />
      <ChangePasswordForm />
    </div>
  )
}
