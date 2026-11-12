import { useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { getErrorMessage, getFieldErrors } from '../lib/http'
import type { Stall, StallInput } from '../types/api'
import { Alert, btnOutline, btnPrimary, inputClass, Spinner } from './ui'

const FIELDS = ['name', 'category', 'location', 'description'] as const
type FieldName = (typeof FIELDS)[number]
type Errors = Partial<Record<FieldName, string>>

function isFieldName(value: string): value is FieldName {
  return (FIELDS as readonly string[]).includes(value)
}

function validate(v: Record<FieldName, string>): Errors {
  const errors: Errors = {}
  const name = v.name.trim()
  if (name.length < 3) errors.name = 'Nama warung minimal 3 karakter'
  else if (name.length > 100) errors.name = 'Nama warung maksimal 100 karakter'
  if (v.category.trim().length > 50) errors.category = 'Kategori maksimal 50 karakter'
  if (v.location.trim().length > 100) errors.location = 'Lokasi maksimal 100 karakter'
  if (v.description.trim().length > 1000) errors.description = 'Deskripsi maksimal 1000 karakter'
  return errors
}

function Field({
  label,
  htmlFor,
  error,
  hint,
  children,
}: {
  label: string
  htmlFor: string
  error?: string
  hint?: string
  children: ReactNode
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-semibold text-text">
        {label}
      </label>
      {children}
      {hint && !error && <p className="mt-1 text-xs text-muted">{hint}</p>}
      {error && <p className="mt-1 text-xs font-medium text-red-600">{error}</p>}
    </div>
  )
}

export default function StallForm({
  initial,
  submitLabel,
  cancelTo,
  onSubmit,
}: {
  initial?: Stall
  submitLabel: string
  cancelTo: string
  onSubmit: (payload: StallInput) => Promise<void>
}) {
  const isEdit = initial !== undefined
  const [name, setName] = useState(initial?.name ?? '')
  const [category, setCategory] = useState(initial?.category ?? '')
  const [location, setLocation] = useState(initial?.location ?? '')
  const [description, setDescription] = useState(initial?.description ?? '')
  const [errors, setErrors] = useState<Errors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(null)

    const clientErrors = validate({ name, category, location, description })
    setErrors(clientErrors)
    if (Object.keys(clientErrors).length > 0) return

    // Backend menolak null; field opsional dikirim sebagai teks (saat ubah, kosong = hapus isi)
    const payload: StallInput = { name: name.trim() }
    if (isEdit || category.trim()) payload.category = category.trim()
    if (isEdit || location.trim()) payload.location = location.trim()
    if (isEdit || description.trim()) payload.description = description.trim()

    setSubmitting(true)
    try {
      await onSubmit(payload)
    } catch (err) {
      const mapped: Errors = {}
      for (const item of getFieldErrors(err)) {
        if (isFieldName(item.field)) mapped[item.field] = item.message
      }
      setErrors(mapped)
      setFormError(getErrorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-5 rounded-2xl border border-border bg-surface p-6 shadow-sm"
    >
      {formError && <Alert type="error">{formError}</Alert>}

      <Field label="Nama warung *" htmlFor="name" error={errors.name}>
        <input
          id="name"
          className={inputClass}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Contoh: Warung Bu Tini"
          disabled={submitting}
        />
      </Field>

      <Field label="Kategori" htmlFor="category" error={errors.category} hint="Contoh: Nasi, Bakso, Minuman">
        <input
          id="category"
          list="kategori-saran"
          className={inputClass}
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          disabled={submitting}
        />
        <datalist id="kategori-saran">
          <option value="Nasi" />
          <option value="Bakso" />
          <option value="Mie" />
          <option value="Minuman" />
          <option value="Camilan" />
        </datalist>
      </Field>

      <Field label="Lokasi" htmlFor="location" error={errors.location}>
        <input
          id="location"
          className={inputClass}
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="Contoh: Kantin FATISDA"
          disabled={submitting}
        />
      </Field>

      <Field label="Deskripsi" htmlFor="description" error={errors.description}>
        <textarea
          id="description"
          rows={4}
          className={inputClass}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          disabled={submitting}
        />
      </Field>

      <div className="flex flex-wrap justify-end gap-2 pt-2">
        <Link to={cancelTo} className={btnOutline}>
          Batal
        </Link>
        <button type="submit" className={btnPrimary} disabled={submitting}>
          {submitting && <Spinner size={16} />}
          {submitting ? 'Menyimpan...' : submitLabel}
        </button>
      </div>
    </form>
  )
}