import React, { useCallback, useEffect, useState } from 'react'
import { couponsApi, formatDateTime, formatINR } from '../lib/api'
import { useToast } from '../context/ToastContext'
import ModalDialog from '../components/ModalDialog'
import type { CouponResponse, DiscountType } from '../types/api'

interface CouponFormState {
  code: string
  description: string
  discount_type: DiscountType
  discount_value: string
  min_order_amount: string
  max_discount_amount: string
  usage_limit: string
  per_user_limit: string
  is_active: boolean
  valid_from: string
  valid_until: string
}

function toLocalDateTimeInput(iso: string | null | undefined): string {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function defaultForm(): CouponFormState {
  const now = new Date()
  const nextMonth = new Date(now.getTime() + 30 * 86400000)
  return {
    code: '',
    description: '',
    discount_type: 'percentage',
    discount_value: '20',
    min_order_amount: '0',
    max_discount_amount: '',
    usage_limit: '',
    per_user_limit: '1',
    is_active: true,
    valid_from: toLocalDateTimeInput(now.toISOString()),
    valid_until: toLocalDateTimeInput(nextMonth.toISOString()),
  }
}

export default function CouponsPage() {
  const { push } = useToast()
  const [coupons, setCoupons] = useState<CouponResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState<{ open: boolean; editing: CouponResponse | null; form: CouponFormState }>({
    open: false,
    editing: null,
    form: defaultForm(),
  })
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<CouponResponse | null>(null)

  const loadCoupons = useCallback(async () => {
    setLoading(true)
    try {
      const list = await couponsApi.list()
      setCoupons(list || [])
    } catch (err) {
      push({ title: 'Failed to load coupons', message: err instanceof Error ? err.message : 'Error', tone: 'error' })
    } finally {
      setLoading(false)
    }
  }, [push])

  useEffect(() => {
    void loadCoupons()
  }, [loadCoupons])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const f = modal.form
    try {
      if (modal.editing) {
        await couponsApi.update(modal.editing.id, {
          description: f.description.trim() || null,
          discount_value: Number(f.discount_value),
          min_order_amount: Number(f.min_order_amount) || 0,
          max_discount_amount: f.max_discount_amount !== '' ? Number(f.max_discount_amount) : null,
          usage_limit: f.usage_limit !== '' ? Number(f.usage_limit) : null,
          per_user_limit: Number(f.per_user_limit) || 1,
          is_active: Boolean(f.is_active),
          valid_from: new Date(f.valid_from).toISOString(),
          valid_until: new Date(f.valid_until).toISOString(),
        })
        push({ title: 'Coupon Updated', message: modal.editing.code, tone: 'success' })
      } else {
        const created = await couponsApi.create({
          code: f.code.trim().toUpperCase(),
          description: f.description.trim() || null,
          discount_type: f.discount_type,
          discount_value: Number(f.discount_value),
          min_order_amount: Number(f.min_order_amount) || 0,
          max_discount_amount: f.max_discount_amount !== '' ? Number(f.max_discount_amount) : null,
          usage_limit: f.usage_limit !== '' ? Number(f.usage_limit) : null,
          per_user_limit: Number(f.per_user_limit) || 1,
          valid_from: new Date(f.valid_from).toISOString(),
          valid_until: new Date(f.valid_until).toISOString(),
        })
        push({ title: 'Coupon Created', message: created.code, tone: 'success' })
      }
      setModal({ open: false, editing: null, form: defaultForm() })
      void loadCoupons()
    } catch (err) {
      push({ title: 'Save Failed', message: err instanceof Error ? err.message : 'Error', tone: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const toggleActive = async (coupon: CouponResponse) => {
    try {
      const updated = await couponsApi.update(coupon.id, { is_active: !coupon.is_active })
      setCoupons((prev) => prev.map((c) => (c.id === coupon.id ? updated : c)))
      push({
        title: updated.is_active ? 'Coupon Activated' : 'Coupon Paused',
        message: updated.code,
        tone: 'success',
      })
    } catch (err) {
      push({ title: 'Update Failed', message: err instanceof Error ? err.message : 'Error', tone: 'error' })
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setSaving(true)
    try {
      await couponsApi.remove(deleteTarget.id)
      push({ title: 'Coupon Deleted', message: deleteTarget.code, tone: 'success' })
      setDeleteTarget(null)
      void loadCoupons()
    } catch (err) {
      push({ title: 'Delete Failed', message: err instanceof Error ? err.message : 'Error', tone: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const nowMs = Date.now()

  return (
    <section aria-label="Coupons management">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="m-0 font-brand text-[clamp(28px,3.5vw,42px)] leading-none tracking-[-0.03em] text-ink uppercase">
            COUPONS
          </h1>
          <p className="m-0 mt-1.5 font-mono text-[12px] text-muted">
            Manage percentage &amp; flat discount codes, caps, and expiry windows
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModal({ open: true, editing: null, form: defaultForm() })}
          className="h-10 cursor-pointer rounded-full border-0 bg-nb-red px-5 font-body text-[13px] font-semibold tracking-[0.04em] text-cream uppercase hover:bg-ink"
        >
          + Create Coupon
        </button>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-black/10 bg-paper p-12 text-center font-mono text-[13px] text-muted">
          Loading coupons...
        </div>
      ) : coupons.length === 0 ? (
        <div className="rounded-2xl border border-black/10 bg-paper p-12 text-center">
          <p className="m-0 font-brand text-[24px] text-ink uppercase">No Coupons Created</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {coupons.map((c) => {
            const expired = new Date(c.valid_until).getTime() < nowMs
            return (
              <article
                key={c.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border-[1.5px] border-black/15 bg-paper p-5"
              >
                <div>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="rounded-xl bg-ink px-3 py-1 font-mono text-[15px] font-bold text-mustard">
                          {c.code}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                            !c.is_active
                              ? 'bg-slate-200 text-slate-700'
                              : expired
                              ? 'bg-red-100 text-nb-red'
                              : 'bg-emerald-100 text-emerald-900'
                          }`}
                        >
                          {!c.is_active ? 'Disabled' : expired ? 'Expired' : 'Active'}
                        </span>
                      </div>
                      {c.description && (
                        <p className="m-0 mt-2 font-body text-[14px] text-muted">{c.description}</p>
                      )}
                    </div>
                    <p className="m-0 font-brand text-[26px] leading-none text-nb-red">
                      {c.discount_type === 'percentage' ? `${c.discount_value}% OFF` : `${formatINR(c.discount_value)} OFF`}
                    </p>
                  </div>

                  <dl className="m-0 mt-4 grid grid-cols-2 gap-2 rounded-xl bg-card/60 p-3 font-mono text-[11px]">
                    <div>
                      <dt className="text-muted">Min Order</dt>
                      <dd className="m-0 font-bold text-ink">{formatINR(c.min_order_amount)}</dd>
                    </div>
                    <div>
                      <dt className="text-muted">Max Discount</dt>
                      <dd className="m-0 font-bold text-ink">
                        {c.max_discount_amount != null ? formatINR(c.max_discount_amount) : 'No cap'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-muted">Usage</dt>
                      <dd className="m-0 font-bold text-ink">
                        {c.used_count} / {c.usage_limit ?? '∞'} (per user: {c.per_user_limit})
                      </dd>
                    </div>
                    <div>
                      <dt className="text-muted">Valid Until</dt>
                      <dd className="m-0 font-bold text-ink">{formatDateTime(c.valid_until)}</dd>
                    </div>
                  </dl>
                </div>

                <div className="flex flex-wrap justify-end gap-2 border-t border-black/10 pt-3">
                  <button
                    type="button"
                    onClick={() => void toggleActive(c)}
                    className="cursor-pointer rounded-full border border-black/20 bg-cream px-3.5 py-1.5 font-mono text-[11px] font-bold text-ink uppercase hover:border-ink"
                  >
                    {c.is_active ? 'Disable' : 'Activate'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setModal({
                        open: true,
                        editing: c,
                        form: {
                          code: c.code,
                          description: c.description || '',
                          discount_type: c.discount_type,
                          discount_value: String(c.discount_value),
                          min_order_amount: String(c.min_order_amount),
                          max_discount_amount: c.max_discount_amount != null ? String(c.max_discount_amount) : '',
                          usage_limit: c.usage_limit != null ? String(c.usage_limit) : '',
                          per_user_limit: String(c.per_user_limit),
                          is_active: c.is_active,
                          valid_from: toLocalDateTimeInput(c.valid_from),
                          valid_until: toLocalDateTimeInput(c.valid_until),
                        },
                      })
                    }
                    className="cursor-pointer rounded-full border border-black/20 bg-paper px-3.5 py-1.5 font-mono text-[11px] font-bold text-ink uppercase hover:border-ink"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(c)}
                    className="cursor-pointer rounded-full border border-nb-red/40 bg-red-50 px-3.5 py-1.5 font-mono text-[11px] font-bold text-nb-red uppercase hover:bg-nb-red hover:text-cream"
                  >
                    Delete
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      )}

      <ModalDialog
        open={modal.open}
        onClose={() => setModal({ open: false, editing: null, form: defaultForm() })}
        title={modal.editing ? `Edit Coupon ${modal.editing.code}` : 'Create Coupon'}
        maxWidth="max-w-[580px]"
      >
        <form onSubmit={handleSave} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1">
              <span className="font-mono text-[11px] font-bold text-muted uppercase">Code *</span>
              <input
                type="text"
                required
                disabled={Boolean(modal.editing)}
                value={modal.form.code}
                onChange={(e) => setModal((s) => ({ ...s, form: { ...s.form, code: e.target.value.toUpperCase() } }))}
                placeholder="NITE20"
                className="h-11 rounded-xl border border-black/20 bg-white px-3 font-mono text-[14px] uppercase disabled:bg-card"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-mono text-[11px] font-bold text-muted uppercase">Discount Type</span>
              <select
                disabled={Boolean(modal.editing)}
                value={modal.form.discount_type}
                onChange={(e) => setModal((s) => ({ ...s, form: { ...s.form, discount_type: e.target.value as DiscountType } }))}
                className="h-11 rounded-xl border border-black/20 bg-white px-3 font-body text-[15px] disabled:bg-card"
              >
                <option value="percentage">Percentage (%)</option>
                <option value="flat">Flat (₹)</option>
              </select>
            </label>
          </div>

          <label className="flex flex-col gap-1">
            <span className="font-mono text-[11px] font-bold text-muted uppercase">Description</span>
            <input
              type="text"
              value={modal.form.description}
              onChange={(e) => setModal((s) => ({ ...s, form: { ...s.form, description: e.target.value } }))}
              className="h-11 rounded-xl border border-black/20 bg-white px-3 font-body text-[14px]"
            />
          </label>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <label className="flex flex-col gap-1">
              <span className="font-mono text-[11px] font-bold text-muted uppercase">Discount Value *</span>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                value={modal.form.discount_value}
                onChange={(e) => setModal((s) => ({ ...s, form: { ...s.form, discount_value: e.target.value } }))}
                className="h-11 rounded-xl border border-black/20 bg-white px-3 font-mono text-[13px]"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-mono text-[11px] font-bold text-muted uppercase">Min Order (₹)</span>
              <input
                type="number"
                step="0.01"
                min="0"
                value={modal.form.min_order_amount}
                onChange={(e) => setModal((s) => ({ ...s, form: { ...s.form, min_order_amount: e.target.value } }))}
                className="h-11 rounded-xl border border-black/20 bg-white px-3 font-mono text-[13px]"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-mono text-[11px] font-bold text-muted uppercase">Max Discount (₹)</span>
              <input
                type="number"
                step="0.01"
                min="0"
                placeholder="Optional"
                value={modal.form.max_discount_amount}
                onChange={(e) => setModal((s) => ({ ...s, form: { ...s.form, max_discount_amount: e.target.value } }))}
                className="h-11 rounded-xl border border-black/20 bg-white px-3 font-mono text-[13px]"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="font-mono text-[11px] font-bold text-muted uppercase">Usage Limit</span>
              <input
                type="number"
                min="1"
                placeholder="Unlimited"
                value={modal.form.usage_limit}
                onChange={(e) => setModal((s) => ({ ...s, form: { ...s.form, usage_limit: e.target.value } }))}
                className="h-11 rounded-xl border border-black/20 bg-white px-3 font-mono text-[13px]"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-mono text-[11px] font-bold text-muted uppercase">Per User Limit</span>
              <input
                type="number"
                min="1"
                required
                value={modal.form.per_user_limit}
                onChange={(e) => setModal((s) => ({ ...s, form: { ...s.form, per_user_limit: e.target.value } }))}
                className="h-11 rounded-xl border border-black/20 bg-white px-3 font-mono text-[13px]"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1">
              <span className="font-mono text-[11px] font-bold text-muted uppercase">Valid From *</span>
              <input
                type="datetime-local"
                required
                value={modal.form.valid_from}
                onChange={(e) => setModal((s) => ({ ...s, form: { ...s.form, valid_from: e.target.value } }))}
                className="h-11 rounded-xl border border-black/20 bg-white px-3 font-mono text-[12px]"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-mono text-[11px] font-bold text-muted uppercase">Valid Until *</span>
              <input
                type="datetime-local"
                required
                value={modal.form.valid_until}
                onChange={(e) => setModal((s) => ({ ...s, form: { ...s.form, valid_until: e.target.value } }))}
                className="h-11 rounded-xl border border-black/20 bg-white px-3 font-mono text-[12px]"
              />
            </label>
          </div>

          {modal.editing && (
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={modal.form.is_active}
                onChange={(e) => setModal((s) => ({ ...s, form: { ...s.form, is_active: e.target.checked } }))}
                className="h-4 w-4 accent-nb-red"
              />
              <span className="font-body text-[14px] font-semibold uppercase">Coupon Active</span>
            </label>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModal({ open: false, editing: null, form: defaultForm() })}
              className="cursor-pointer rounded-full border border-black/20 bg-transparent px-4 py-2 font-body text-[14px] font-semibold text-ink uppercase"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="cursor-pointer rounded-full border-0 bg-nb-red px-5 py-2 font-body text-[14px] font-semibold text-cream uppercase hover:bg-ink disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Coupon'}
            </button>
          </div>
        </form>
      </ModalDialog>

      <ModalDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title={`Delete Coupon ${deleteTarget?.code}?`}
        maxWidth="max-w-[420px]"
      >
        <p className="m-0 font-body text-[15px] text-muted">
          This permanently deletes the coupon code.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            autoFocus
            onClick={() => setDeleteTarget(null)}
            className="cursor-pointer rounded-full border border-black/20 bg-paper px-4 py-2 font-body text-[14px] font-semibold text-ink uppercase"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleDelete()}
            className="cursor-pointer rounded-full border-0 bg-nb-red px-5 py-2 font-body text-[14px] font-semibold text-cream uppercase hover:bg-ink disabled:opacity-50"
          >
            {saving ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </ModalDialog>
    </section>
  )
}
