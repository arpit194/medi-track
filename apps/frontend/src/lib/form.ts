export function fieldError(errors: unknown[]): string | undefined {
  if (!errors.length) return undefined
  const e = errors[0]
  if (typeof e === 'string') return e
  if (e && typeof e === 'object' && 'message' in e) return String((e as { message: unknown }).message)
  return 'Invalid value'
}
