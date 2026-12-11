import React, { useCallback, useEffect, useState } from 'react'
import { formatDateTime, staffApi } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import ModalDialog from '../components/ModalDialog'
import type { ProfileResponse, UserRole } from '../types/api'

const STAFF_ROLES: Array<{ id: UserRole; label: string }> = [
  { id: 'admin', label: 'Admin' },
  { id: 'kitchen_staff', label: 'Kitchen Staff' },
  { id: 'delivery_agent', label: 'Delivery Agent' },
]

export default function StaffPage() {
  const { user: currentUser } = useAuth()
  const { push } = useToast()
  const [staff, setStaff] = useState<ProfileResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [createOpen, setCreateOpen] = useState(false)
  const [form, setForm] = useState<{ phone: string; name: string; role: UserRole }>({
    phone: '+91',
    name: '',
    role: 'kitchen_staff',
  })
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<ProfileResponse | null>(null)

  const loadStaff = useCallback(async () => {
    setLoading(true)
    try {
      const list = await staffApi.list()
      setStaff(list || [])
    } catch (err) {
      push({ title: 'Failed to load staff', message: err instanceof Error ? err.message : 'Error', tone: 'error' })
    } finally {
      setLoading(false)
    }
  }, [push])

  useEffect(() => {
    void loadStaff()
  }, [loadStaff])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      await staffApi.create({
        phone: form.phone.trim(),
        name: form.name.trim(),
        role: form.role,
      })
      push({ title: 'Staff Added', message: form.name.trim(), tone: 'success' })
      setCreateOpen(false)
      setForm({ phone: '+91', name: '', role: 'kitchen_staff' })
      void loadStaff()
    } catch (err) {
      push({ title: 'Create Failed', message: err instanceof Error ? err.message : 'Error', tone: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const handleRoleChange = async (member: ProfileResponse, nextRole: UserRole) => {
    try {
      const updated = await staffApi.updateRole(member.id, nextRole)
      setStaff((prev) => prev.map((s) => (s.id === member.id ? updated : s)))
      push({ title: 'Role Updated', message: `${updated.name || updated.phone} → ${updated.role}`, tone: 'success' })
    } catch (err) {
      push({ title: 'Update Failed', message: err instanceof Error ? err.message : 'Error', tone: 'error' })
    }
  }

  const handleToggleActive = async (member: ProfileResponse) => {
    try {
      const updated = await staffApi.toggleActive(member.id)
      setStaff((prev) => prev.map((s) => (s.id === member.id ? updated : s)))
      push({
        title: updated.is_active ? 'Staff Activated' : 'Staff Deactivated',
        message: updated.name || updated.phone,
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
      await staffApi.remove(deleteTarget.id)
      push({ title: 'Staff Removed', message: deleteTarget.name || deleteTarget.phone, tone: 'success' })
      setDeleteTarget(null)
      void loadStaff()
    } catch (err) {
      push({ title: 'Delete Failed', message: err instanceof Error ? err.message : 'Error', tone: 'error' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <section aria-label="Staff management">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="m-0 font-brand text-[clamp(28px,3.5vw,42px)] leading-none tracking-[-0.03em] text-ink uppercase">
            STAFF &amp; AGENTS
          </h1>
          <p className="m-0 mt-1.5 font-mono text-[12px] text-muted">
            Manage admin, kitchen staff, and delivery agent accounts
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="h-10 cursor-pointer rounded-full border-0 bg-nb-red px-5 font-body text-[13px] font-semibold tracking-[0.04em] text-cream uppercase hover:bg-ink"
        >
          + Add Staff Member
        </button>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-black/10 bg-paper p-12 text-center font-mono text-[13px] text-muted">
          Loading staff...
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border-[1.5px] border-black/15 bg-paper">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-black/10 bg-card/70 font-mono text-[11px] text-muted uppercase">
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Added</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/10">
              {staff.map((m) => {
                const isSelf = m.id === currentUser?.id
                return (
                  <tr key={m.id} className="hover:bg-cream/60">
                    <td className="px-4 py-3 font-body text-[15px] font-bold text-ink">
                      {m.name || 'Staff'} {isSelf && <span className="font-mono text-[10px] text-nb-red">(YOU)</span>}
                    </td>
                    <td className="px-4 py-3 font-mono text-[12px] text-ink">{m.phone}</td>
                    <td className="px-4 py-3">
                      <select
                        disabled={isSelf}
                        value={m.role}
                        onChange={(e) => void handleRoleChange(m, e.target.value as UserRole)}
                        aria-label={`Role for ${m.name || m.phone}`}
                        className="h-9 rounded-xl border border-black/20 bg-white px-2.5 font-mono text-[12px] text-ink disabled:opacity-60"
                      >
                        {STAFF_ROLES.map((r) => (
                          <option key={r.id} value={r.id}>{r.label}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                          m.is_active ? 'bg-emerald-100 text-emerald-900' : 'bg-red-100 text-nb-red'
                        }`}
                      >
                        {m.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-[12px] text-muted">{formatDateTime(m.created_at)}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-2">
                        <button
                          type="button"
                          disabled={isSelf}
                          onClick={() => void handleToggleActive(m)}
                          className="cursor-pointer rounded-full border border-black/20 bg-card px-3 py-1 font-mono text-[11px] font-bold text-ink uppercase hover:border-ink disabled:opacity-45"
                        >
                          {m.is_active ? 'Deactivate' : 'Activate'}
                        </button>
                        <button
                          type="button"
                          disabled={isSelf}
                          onClick={() => setDeleteTarget(m)}
                          className="cursor-pointer rounded-full border border-nb-red/40 bg-red-50 px-3 py-1 font-mono text-[11px] font-bold text-nb-red uppercase hover:bg-nb-red hover:text-cream disabled:opacity-45"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      <ModalDialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Add Staff Member"
        maxWidth="max-w-[460px]"
      >
        <form onSubmit={handleCreate} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1">
            <span className="font-mono text-[11px] font-bold text-muted uppercase">Full Name *</span>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm((s) => ({ ...s, name: e.target.value }))}
              placeholder="Kitchen Chef 2"
              className="h-11 rounded-xl border border-black/20 bg-white px-3 font-body text-[15px]"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-mono text-[11px] font-bold text-muted uppercase">Phone (+91...) *</span>
            <input
              type="tel"
              required
              value={form.phone}
              onChange={(e) => setForm((s) => ({ ...s, phone: e.target.value }))}
              placeholder="+919876543210"
              className="h-11 rounded-xl border border-black/20 bg-white px-3 font-mono text-[14px]"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-mono text-[11px] font-bold text-muted uppercase">Role *</span>
            <select
              value={form.role}
              onChange={(e) => setForm((s) => ({ ...s, role: e.target.value as UserRole }))}
              className="h-11 rounded-xl border border-black/20 bg-white px-3 font-body text-[15px]"
            >
              {STAFF_ROLES.map((r) => (
                <option key={r.id} value={r.id}>{r.label}</option>
              ))}
            </select>
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="cursor-pointer rounded-full border border-black/20 bg-transparent px-4 py-2 font-body text-[14px] font-semibold text-ink uppercase"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="cursor-pointer rounded-full border-0 bg-nb-red px-5 py-2 font-body text-[14px] font-semibold text-cream uppercase hover:bg-ink disabled:opacity-50"
            >
              {saving ? 'Adding...' : 'Create Staff'}
            </button>
          </div>
        </form>
      </ModalDialog>

      <ModalDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title={`Remove ${deleteTarget?.name || deleteTarget?.phone}?`}
        maxWidth="max-w-[420px]"
      >
        <p className="m-0 font-body text-[15px] text-muted">
          Permanently deletes this staff account.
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
            {saving ? 'Removing...' : 'Remove'}
          </button>
        </div>
      </ModalDialog>
    </section>
  )
}
