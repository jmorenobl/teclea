/** A text field of a submitted form; a missing field or a file is the empty string. */
export function field(form: FormData, name: string): string {
  const value = form.get(name)
  return typeof value === 'string' ? value : ''
}
