import { useRef, useState } from 'react'
import { useForm } from '@tanstack/react-form'
import { z } from 'zod'
import { UploadIcon, FileIcon, XIcon } from 'lucide-react'
import { useCreateReportMutation } from '#/hooks/reports'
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
import { NativeSelect, NativeSelectOption } from '#/components/ui/native-select'
import { DatePicker } from '#/components/shared/DatePicker'
import { cn } from '#/lib/utils'

const REPORT_TYPES = [
  'Blood Test',
  'X-Ray',
  'Prescription',
  'Scan',
  'ECG',
  'Pathology',
  'Other',
]

const uploadSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  type: z.string().min(1, 'Type is required'),
  date: z.string().min(1, 'Date is required'),
  doctorName: z.string().min(1, 'Doctor name is required'),
  notes: z.string(),
})

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  sessionId: string
}

export function UploadReportDialog({ open, onOpenChange, sessionId }: Props) {
  const mutation = useCreateReportMutation(sessionId)
  const [file, setFile] = useState<File | null>(null)
  const [fileError, setFileError] = useState('')
  const [dragOver, setDragOver] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  function handleFile(f: File) {
    setFile(f)
    setFileError('')
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    setDragOver(false)
    const f = e.dataTransfer.files[0]
    if (f) handleFile(f)
  }

  const form = useForm({
    defaultValues: {
      title: '',
      type: REPORT_TYPES[0]!,
      date: '',
      doctorName: '',
      notes: '',
    },
    validators: { onChange: uploadSchema },
    onSubmit: async ({ value }) => {
      if (!file) {
        setFileError('Please select a file')
        return
      }
      try {
        await mutation.mutateAsync({
          sessionId,
          title: value.title,
          type: value.type,
          date: value.date,
          doctorName: value.doctorName,
          notes: value.notes || undefined,
          file,
        })
        onOpenChange(false)
        form.reset()
        setFile(null)
      } catch {
        // shown via mutation.error
      }
    },
  })

  function toErrors(errors: unknown[]) {
    return errors.map((e) => ({
      message: (e && typeof e === 'object' && 'message' in e) ? String((e as { message: unknown }).message) : '',
    }))
  }

  return (
    <Dialog open={open} onOpenChange={(o) => {
      if (!mutation.isPending) {
        onOpenChange(o)
        if (!o) { form.reset(); setFile(null); setFileError('') }
      }
    }}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Upload report</DialogTitle>
        </DialogHeader>

        <form
          onSubmit={(e) => { e.preventDefault(); e.stopPropagation(); void form.handleSubmit() }}
          noValidate
          className="flex flex-col gap-4"
        >
          <FieldGroup>
            {/* File drop zone */}
            <div className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-foreground">File</span>
              <div
                className={cn(
                  'relative flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed px-4 py-6 text-center transition-colors cursor-pointer',
                  dragOver ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50 hover:bg-muted/50',
                  file && 'border-primary/40 bg-primary/5',
                )}
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  className="sr-only"
                  onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f) }}
                />
                {file ? (
                  <div className="flex w-full items-center gap-2 text-sm text-foreground">
                    <FileIcon className="size-4 text-primary shrink-0" />
                    <span className="line-clamp-1 min-w-0 flex-1 text-left">{file.name}</span>
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); setFile(null) }}
                      className="shrink-0 text-muted-foreground hover:text-foreground"
                      aria-label="Remove file"
                    >
                      <XIcon className="size-4" />
                    </button>
                  </div>
                ) : (
                  <>
                    <UploadIcon className="size-6 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium text-foreground">Click to upload or drag and drop</p>
                      <p className="text-xs text-muted-foreground mt-0.5">PDF, JPG, or PNG</p>
                    </div>
                  </>
                )}
              </div>
              {fileError && <p className="text-xs text-destructive">{fileError}</p>}
            </div>

            {/* Title */}
            <form.Field name="title">
              {(field) => (
                <Field>
                  <FieldLabel htmlFor={field.name}>Title</FieldLabel>
                  <Input
                    id={field.name}
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    onBlur={field.handleBlur}
                    placeholder="e.g. Complete Blood Count"
                    disabled={mutation.isPending}
                  />
                  {field.state.meta.isTouched && (
                    <FieldError errors={toErrors(field.state.meta.errors)} />
                  )}
                </Field>
              )}
            </form.Field>

            {/* Type */}
            <form.Field name="type">
              {(field) => (
                <Field>
                  <FieldLabel htmlFor={field.name}>Type</FieldLabel>
                  <NativeSelect
                    id={field.name}
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    disabled={mutation.isPending}
                    className="w-full"
                  >
                    {REPORT_TYPES.map((t) => (
                      <NativeSelectOption key={t} value={t}>{t}</NativeSelectOption>
                    ))}
                  </NativeSelect>
                </Field>
              )}
            </form.Field>

            {/* Date */}
            <form.Field name="date">
              {(field) => (
                <Field>
                  <FieldLabel htmlFor={field.name}>Report date</FieldLabel>
                  <DatePicker
                    id={field.name}
                    value={field.state.value}
                    onChange={field.handleChange}
                    onBlur={field.handleBlur}
                    disabled={mutation.isPending}
                    disableFuture
                    placeholder="Pick a date"
                  />
                  {field.state.meta.isTouched && (
                    <FieldError errors={toErrors(field.state.meta.errors)} />
                  )}
                </Field>
              )}
            </form.Field>

            {/* Doctor name */}
            <form.Field name="doctorName">
              {(field) => (
                <Field>
                  <FieldLabel htmlFor={field.name}>Doctor / lab name</FieldLabel>
                  <Input
                    id={field.name}
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    onBlur={field.handleBlur}
                    placeholder="e.g. Dr. Priya Sharma"
                    disabled={mutation.isPending}
                  />
                  {field.state.meta.isTouched && (
                    <FieldError errors={toErrors(field.state.meta.errors)} />
                  )}
                </Field>
              )}
            </form.Field>

            {/* Notes */}
            <form.Field name="notes">
              {(field) => (
                <Field>
                  <FieldLabel htmlFor={field.name}>
                    Notes <span className="text-muted-foreground font-normal">(optional)</span>
                  </FieldLabel>
                  <Textarea
                    id={field.name}
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    onBlur={field.handleBlur}
                    placeholder="Any context about this report…"
                    rows={2}
                    disabled={mutation.isPending}
                  />
                </Field>
              )}
            </form.Field>
          </FieldGroup>

          {mutation.isError && (
            <p className="text-sm text-destructive">{getErrorMessage(mutation.error)}</p>
          )}

          <DialogFooter>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? 'Uploading…' : 'Upload report'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
