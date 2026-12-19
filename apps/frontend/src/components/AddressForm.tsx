import { useEffect, useState, type FormEvent } from 'react'
import type { AddressCreate, AddressResponse } from '../types/api'

interface AddressFormProps {
  initial?: AddressResponse | null
  submitLabel?: string
  onCancel?: () => void
  onSubmit: (payload: AddressCreate) => Promise<void>
}

const emptyForm: AddressCreate = {
  label: '',
  address_line1: '',
  address_line2: '',
  city: '',
  state: '',
  pincode: '',
  landmark: '',
  is_default: false,
}

const inputClass =
  'w-full rounded-[10px] border-[1.5px] border-black/[0.14] bg-white px-4 py-[14px] font-body text-[15px] text-ink outline-none transition-[border-color] duration-150 focus:border-ink'
const labelClass =
  'flex flex-col gap-[6px] [&_span]:font-body [&_span]:text-[11px] [&_span]:font-bold [&_span]:leading-none [&_span]:tracking-[0.08em] [&_span]:text-muted [&_span]:uppercase'

export default function AddressForm({ initial, submitLabel, onCancel, onSubmit }: AddressFormProps) {
  const [form, setForm] = useState<AddressCreate>(emptyForm)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    setForm(
      initial
        ? {
            label: initial.label,
            address_line1: initial.address_line1,
            address_line2: initial.address_line2 ?? '',
            city: initial.city,
            state: initial.state,
            pincode: initial.pincode,
            landmark: initial.landmark ?? '',
            is_default: initial.is_default,
          }
        : emptyForm
    )
    setError('')
  }, [initial])

  const setField = (key: keyof AddressCreate, value: string | boolean) => {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    if (!form.label.trim() || !form.address_line1.trim() || !form.city.trim() || !form.state.trim() || !form.pincode.trim()) {
      setError('Please fill in label, address, city, state and pincode.')
      return
    }
    setSaving(true)
    try {
      await onSubmit({
        label: form.label.trim(),
        address_line1: form.address_line1.trim(),
        address_line2: form.address_line2?.trim() || null,
        city: form.city.trim(),
        state: form.state.trim(),
        pincode: form.pincode.trim(),
        landmark: form.landmark?.trim() || null,
        is_default: Boolean(form.is_default),
      })
      if (!initial) setForm(emptyForm)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save address.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4 max-[560px]:grid-cols-1">
      <label className={labelClass}>
        <span>Label</span>
        <input
          value={form.label}
          onChange={(e) => setField('label', e.target.value)}
          placeholder="Home / Work"
          className={inputClass}
        />
      </label>
      <label className={labelClass}>
        <span>Landmark</span>
        <input
          value={form.landmark ?? ''}
          onChange={(e) => setField('landmark', e.target.value)}
          placeholder="Near city park"
          className={inputClass}
        />
      </label>
      <label className={`${labelClass} col-span-2 max-[560px]:col-span-1`}>
        <span>Address line 1</span>
        <input
          value={form.address_line1}
          onChange={(e) => setField('address_line1', e.target.value)}
          placeholder="House / flat / street"
          className={inputClass}
        />
      </label>
      <label className={`${labelClass} col-span-2 max-[560px]:col-span-1`}>
        <span>Address line 2</span>
        <input
          value={form.address_line2 ?? ''}
          onChange={(e) => setField('address_line2', e.target.value)}
          placeholder="Area / sector (optional)"
          className={inputClass}
        />
      </label>
      <label className={labelClass}>
        <span>City</span>
        <input
          value={form.city}
          onChange={(e) => setField('city', e.target.value)}
          placeholder="Pune"
          className={inputClass}
        />
      </label>
      <label className={labelClass}>
        <span>State</span>
        <input
          value={form.state}
          onChange={(e) => setField('state', e.target.value)}
          placeholder="Maharashtra"
          className={inputClass}
        />
      </label>
      <label className={labelClass}>
        <span>Pincode</span>
        <input
          value={form.pincode}
          onChange={(e) => setField('pincode', e.target.value)}
          placeholder="411001"
          inputMode="numeric"
          maxLength={10}
          className={inputClass}
        />
      </label>
      <label className="flex items-center gap-2 self-end pb-[14px] font-body text-[14px] text-ink">
        <input
          type="checkbox"
          checked={Boolean(form.is_default)}
          onChange={(e) => setField('is_default', e.target.checked)}
          className="h-4 w-4 accent-[#DA0711]"
        />
        Set as default address
      </label>

      {error && <p className="col-span-full m-0 font-body text-[13px] text-nb-red">{error}</p>}

      <div className="col-span-full flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex min-h-[46px] cursor-pointer items-center justify-center rounded-full border-0 bg-nb-red px-6 font-body text-[14px] font-semibold leading-none text-cream transition-colors hover:bg-ink disabled:cursor-not-allowed disabled:bg-card disabled:text-muted"
        >
          {saving ? 'Saving…' : submitLabel || (initial ? 'SAVE CHANGES' : 'ADD ADDRESS')}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={saving}
            className="inline-flex min-h-[46px] cursor-pointer items-center justify-center rounded-full border-2 border-ink bg-transparent px-6 font-body text-[14px] font-semibold leading-none text-ink transition-colors hover:bg-ink hover:text-cream"
          >
            CANCEL
          </button>
        )}
      </div>
    </form>
  )
}
