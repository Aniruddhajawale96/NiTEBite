import { useCallback, useEffect, useState } from 'react'
import { customersApi, formatDateTime, formatINR } from '../lib/api'
import { useToast } from '../context/ToastContext'
import ModalDialog from '../components/ModalDialog'
import { ORDER_STATUS_META } from '../components/OrderDetailDrawer'
import type { OrderListResponse, ProfileResponse } from '../types/api'

export default function CustomersPage() {
  const { push } = useToast()
  const [customers, setCustomers] = useState<ProfileResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [selectedCustomer, setSelectedCustomer] = useState<ProfileResponse | null>(null)
  const [customerOrders, setCustomerOrders] = useState<OrderListResponse[]>([])
  const [loadingOrders, setLoadingOrders] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 250)
    return () => clearTimeout(t)
  }, [search])

  const loadCustomers = useCallback(async () => {
    setLoading(true)
    try {
      const list = await customersApi.list(debouncedSearch)
      setCustomers(list || [])
    } catch (err) {
      push({ title: 'Failed to load customers', message: err instanceof Error ? err.message : 'Error', tone: 'error' })
    } finally {
      setLoading(false)
    }
  }, [debouncedSearch, push])

  useEffect(() => {
    void loadCustomers()
  }, [loadCustomers])

  const openCustomerOrders = async (customer: ProfileResponse) => {
    setSelectedCustomer(customer)
    setLoadingOrders(true)
    try {
      const list = await customersApi.orders(customer.id)
      setCustomerOrders(list || [])
    } catch (err) {
      push({ title: 'Failed to load order history', message: err instanceof Error ? err.message : 'Error', tone: 'error' })
      setCustomerOrders([])
    } finally {
      setLoadingOrders(false)
    }
  }

  const handleToggleActive = async (customer: ProfileResponse) => {
    try {
      const updated = await customersApi.toggleActive(customer.id)
      setCustomers((prev) => prev.map((c) => (c.id === customer.id ? updated : c)))
      if (selectedCustomer?.id === customer.id) setSelectedCustomer(updated)
      push({
        title: updated.is_active ? 'Account Activated' : 'Account Deactivated',
        message: updated.name || updated.phone,
        tone: 'success',
      })
    } catch (err) {
      push({ title: 'Action Failed', message: err instanceof Error ? err.message : 'Error', tone: 'error' })
    }
  }

  return (
    <section aria-label="Customers">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="m-0 font-brand text-[clamp(28px,3.5vw,42px)] leading-none tracking-[-0.03em] text-ink uppercase">
            CUSTOMERS
          </h1>
          <p className="m-0 mt-1.5 font-mono text-[12px] text-muted">
            Search customers, inspect order history, or activate/deactivate accounts
          </p>
        </div>

        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name or phone..."
          aria-label="Search customers"
          className="h-10 w-[260px] max-w-full rounded-full border-[1.5px] border-black/15 bg-paper px-4 font-mono text-[12px] text-ink outline-none focus:border-ink"
        />
      </div>

      {loading ? (
        <div className="rounded-2xl border border-black/10 bg-paper p-12 text-center font-mono text-[13px] text-muted">
          Loading customers...
        </div>
      ) : customers.length === 0 ? (
        <div className="rounded-2xl border border-black/10 bg-paper p-12 text-center">
          <p className="m-0 font-brand text-[24px] text-ink uppercase">No Customers Found</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border-[1.5px] border-black/15 bg-paper">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-black/10 bg-card/70 font-mono text-[11px] text-muted uppercase">
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Joined</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/10">
              {customers.map((c) => (
                <tr key={c.id} className="hover:bg-cream/60">
                  <td className="px-4 py-3 font-body text-[15px] font-bold text-ink">
                    {c.name || 'Unnamed Customer'}
                  </td>
                  <td className="px-4 py-3 font-mono text-[12px] text-ink">{c.phone}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                        c.is_active ? 'bg-emerald-100 text-emerald-900' : 'bg-red-100 text-nb-red'
                      }`}
                    >
                      {c.is_active ? 'Active' : 'Suspended'}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-[12px] text-muted">
                    {formatDateTime(c.created_at)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-2">
                      <button
                        type="button"
                        onClick={() => void openCustomerOrders(c)}
                        className="cursor-pointer rounded-full border border-ink bg-transparent px-3 py-1 font-mono text-[11px] font-bold text-ink uppercase hover:bg-ink hover:text-cream"
                      >
                        Orders
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleToggleActive(c)}
                        className="cursor-pointer rounded-full border border-black/20 bg-card px-3 py-1 font-mono text-[11px] font-bold text-ink uppercase hover:border-ink"
                      >
                        {c.is_active ? 'Disable' : 'Enable'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ModalDialog
        open={Boolean(selectedCustomer)}
        onClose={() => setSelectedCustomer(null)}
        title={selectedCustomer?.name || selectedCustomer?.phone || 'Customer'}
        subtitle={selectedCustomer ? `${selectedCustomer.phone} · Joined ${formatDateTime(selectedCustomer.created_at)}` : undefined}
        maxWidth="max-w-[640px]"
      >
        {loadingOrders ? (
          <p className="py-8 text-center font-mono text-[12px] text-muted">Loading customer orders...</p>
        ) : customerOrders.length === 0 ? (
          <p className="py-8 text-center font-mono text-[12px] text-muted">No orders placed by this customer yet.</p>
        ) : (
          <div className="divide-y divide-black/10 rounded-2xl border border-black/10 bg-paper">
            {customerOrders.map((o) => {
              const meta = ORDER_STATUS_META[o.status]
              return (
                <div key={o.id} className="flex items-center justify-between gap-3 px-4 py-3">
                  <div>
                    <p className="m-0 font-mono text-[13px] font-bold text-ink">{o.order_number}</p>
                    <p className="m-0 font-mono text-[11px] text-muted">{formatDateTime(o.placed_at)}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${meta.cls}`}>
                      {meta.label}
                    </span>
                    <span className="font-mono text-[13px] font-bold text-nb-red">{formatINR(o.total_amount)}</span>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </ModalDialog>
    </section>
  )
}
