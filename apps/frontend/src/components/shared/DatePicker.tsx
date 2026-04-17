import { useState } from 'react'
import { format, parseISO, isValid } from 'date-fns'
import { CalendarIcon } from 'lucide-react'
import { Calendar } from '#/components/ui/calendar'
import { buttonVariants } from '#/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '#/components/ui/popover'
import { cn } from '#/lib/utils'

type DatePickerProps = {
  value: string
  onChange: (value: string) => void
  onBlur?: () => void
  id?: string
  placeholder?: string
  disabled?: boolean
  disableFuture?: boolean
  fromYear?: number
  toYear?: number
}

export function DatePicker({
  value,
  onChange,
  onBlur,
  id,
  placeholder = 'Pick a date',
  disabled = false,
  disableFuture = false,
  fromYear,
  toYear,
}: DatePickerProps) {
  const [open, setOpen] = useState(false)
  const selected = value && isValid(parseISO(value)) ? parseISO(value) : undefined
  const currentYear = new Date().getFullYear()

  function handleSelect(date: Date | undefined) {
    onChange(date ? format(date, 'yyyy-MM-dd') : '')
    setOpen(false)
  }

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen)
    if (!nextOpen) onBlur?.()
  }

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger
        id={id}
        disabled={disabled}
        className={cn(
          buttonVariants({ variant: 'outline' }),
          'w-full justify-start h-11 font-normal',
          !selected && 'text-muted-foreground',
        )}
      >
        <CalendarIcon className="size-4" />
        {selected ? format(selected, 'd MMM yyyy') : placeholder}
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto p-0">
        <Calendar
          mode="single"
          selected={selected}
          defaultMonth={selected}
          onSelect={handleSelect}
          captionLayout="dropdown"
          fromYear={fromYear ?? currentYear - 120}
          toYear={toYear ?? (disableFuture ? currentYear : currentYear + 10)}
          disabled={disableFuture ? (date) => date > new Date() : undefined}
          autoFocus
        />
      </PopoverContent>
    </Popover>
  )
}
