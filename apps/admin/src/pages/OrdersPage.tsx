import { useCallback, useEffect, useState } from 'react'
import { formatDateTime, formatINR, ordersApi } from '../lib/api'
import { useToast } from '../context/ToastContext'
import OrderDetailDrawer, { ORDER_STATUS_META, PAYMENT_STATUS_META } from '../components/OrderDetailDrawer'
import type { AdminOrderListResponse, OrderStatus } from '../types/api'

const STATUS_FILTERS: Array<{ id: 'all' | OrderStatus; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'placed', label: 'Placed' },
  { id: 'confirmed', label: 'Confirmed' },
  { id: 'preparing', label: 'Preparing' },
  { id: 'out_for_delivery', label: 'Out for Delivery' },
  { id: 'delivered', label: 'Delivered' },
  { id: 'cancelled', label: 'Cancelled' },
]

interface OrdersPageProps {
  liveEventVersion: number
  onActiveCountChange?: (count: number) => void
}

export default function OrdersPage({ liveEventVersion, onActiveCountChange }: OrdersPageProps) {
  const { push } = useToast()
  const [orders, setOrders] = useState<AdminOrderListResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all')
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 250)
    return () => clearTimeout(t)
  }, [search])

  const fetchOrders = useCallback(async () => {
    try {
      const list = await ordersApi.list({ status: statusFilter, search: debouncedSearch })
      setOrders(list)
      if (statusFilter === 'all' && !debouncedSearch.trim()) {
        const active = list.filter((o) =>
          ['placed', 'confirmed', 'preparing', 'out_for_delivery'].includes(o.status)
        ).length
        onActiveCountChange?.(active)
      }
    } catch (err) {
      push({ title: 'Failed to load orders', message: err instanceof Error ? err.message : 'Error', tone: 'error' })
    } finally {
      setLoading(false)
    }
  }, [statusFilter, debouncedSearch, push, onActiveCountChange])

  useEffect(() => {
    void fetchOrders()
  }, [fetchOrders, liveEventVersion])

  const handleQuickAdvance = async (order: AdminOrderListResponse) => {
    const meta = ORDER_STATUS_META[order.status]
    if (!meta?.next) return
    setBusyId(order.id)
    try {
      const payload: { status: OrderStatus; estimated_delivery_time?: number } = { status: meta.next }
      if (meta.next === 'confirmed' && !order.estimated_delivery_time) {
        payload.estimated_delivery_time = 25
      }
      await ordersApi.updateStatus(order.id, payload)
      push({
        title: 'Status Updated',
        message: `${order.order_number} → ${ORDER_STATUS_META[meta.next]?.label || meta.next}`,
        tone: 'success',
      })
      void fetchOrders()
    } catch (err) {
      push({ title: 'Status Update Failed', message: err instanceof Error ? err.message : 'Error', tone: 'error' })
    } finally {
      setBusyId(null)
    }
  }

  return (
    <section aria-label="Live orders">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="m-0 font-brand text-[clamp(28px,3.5vw,42px)] leading-none tracking-[-0.03em] text-ink uppercase">
            LIVE ORDERS
          </h1>
          <p className="m-0 mt-1.5 font-mono text-[12px] text-muted">
            Real-time kitchen &amp; dispatch board · Click any order for full customer, address &amp; items
          </p>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search #order, name, phone..."
            aria-label="Search orders"
            className="h-10 w-[260px] max-w-full rounded-full border-[1.5px] border-black/15 bg-paper px-4 font-mono text-[12px] text-ink outline-none focus:border-ink"
          />
          <button
            type="button"
            onClick={() => void fetchOrders()}
            className="h-10 cursor-pointer rounded-full border-[1.5px] border-ink bg-paper px-4 font-body text-[13px] font-semibold tracking-[0.04em] text-ink uppercase hover:bg-ink hover:text-cream"
          >
            Refresh
          </button>
        </div>
      </div>

      <div className="mb-5 flex flex-wrap gap-2">
        {STATUS_FILTERS.map((f) => {
          const active = statusFilter === f.id
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => setStatusFilter(f.id)}
              className={`cursor-pointer rounded-full border-[1.5px] px-4 py-1.5 font-body text-[13px] font-semibold tracking-[0.04em] uppercase transition-colors ${
                active
                  ? 'border-ink bg-ink text-cream'
                  : 'border-black/15 bg-paper text-ink hover:border-ink'
              }`}
            >
              {f.label}
            </button>
          )
        })}
      </div>

      {loading ? (
        <div className="rounded-2xl border border-black/10 bg-paper p-12 text-center font-mono text-[13px] text-muted">
          Loading orders...
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-black/10 bg-paper p-12 text-center">
          <p className="m-0 font-brand text-[24px] text-ink uppercase">No matching orders</p>
          <p className="m-0 mt-1 font-mono text-[12px] text-muted">
            New customer orders will appear here automatically over WebSocket.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {orders.map((order) => {
            const meta = ORDER_STATUS_META[order.status]
            const payMeta = PAYMENT_STATUS_META[order.payment_status]
            const itemCount = (order.items || []).reduce((s, it) => s + it.quantity, 0)

            return (
              <article
                key={order.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border-[1.5px] border-black/15 bg-paper p-5 shadow-xs transition-shadow hover:shadow-md"
              >
                <div>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[16px] font-bold text-ink">
                          {order.order_number}
                        </span>
                        <span className={`rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase ${meta.cls}`}>
                          {meta.label}
                        </span>
                        <span className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${payMeta.cls}`}>
                          {payMeta.label}
                        </span>
                      </div>
                      <p className="m-0 mt-1 font-mono text-[11px] text-muted">
                        {formatDateTime(order.placed_at)}
                        {order.estimated_delivery_time ? ` · ETA ${order.estimated_delivery_time}m` : ''}
                      </p>
                    </div>
                    <p className="m-0 font-brand text-[24px] leading-none text-nb-red">
                      {formatINR(order.total_amount)}
                    </p>
                  </div>

                  <div className="mt-3 grid grid-cols-1 gap-2 rounded-xl bg-card/70 p-3 sm:grid-cols-2">
                    <div>
                      <p className="m-0 font-mono text-[10px] font-bold text-muted uppercase">Customer</p>
                      <p className="m-0 font-body text-[14px] font-bold text-ink">
                        {order.user?.name || 'Customer'} · {order.user?.phone || '—'}
                      </p>
                    </div>
                    <div>
                      <p className="m-0 font-mono text-[10px] font-bold text-muted uppercase">Delivery To</p>
                      <p className="m-0 truncate font-body text-[13px] text-ink">
                        {order.delivery_address
                          ? `${order.delivery_address.label}: ${order.delivery_address.address_line1}, ${order.delivery_address.city}`
                          : 'No address'}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {(order.items || []).slice(0, 4).map((it) => (
                      <span
                        key={it.id}
                        className="rounded-lg border border-black/10 bg-cream px-2.5 py-1 font-mono text-[11px] text-ink"
                      >
                        {it.quantity}× {it.menu_item?.name || 'Item'}
                      </span>
                    ))}
                    {order.items?.length > 4 && (
                      <span className="rounded-lg bg-card px-2.5 py-1 font-mono text-[11px] text-muted">
                        +{order.items.length - 4} more ({itemCount} total)
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-black/10 pt-3">
                  <span className="font-mono text-[11px] text-muted">
                    Agent: {order.delivery_agent ? (order.delivery_agent.name || order.delivery_agent.phone) : 'Unassigned'}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedOrderId(order.id)}
                      className="cursor-pointer rounded-full border-[1.5px] border-ink bg-transparent px-4 py-1.5 font-body text-[13px] font-semibold tracking-[0.04em] text-ink uppercase hover:bg-ink hover:text-cream"
                    >
                      Full Details
                    </button>
                    {meta.next && (
                      <button
                        type="button"
                        disabled={busyId === order.id}
                        onClick={() => void handleQuickAdvance(order)}
                        className="cursor-pointer rounded-full border-0 bg-nb-red px-4 py-1.5 font-body text-[13px] font-semibold tracking-[0.04em] text-cream uppercase transition-colors hover:bg-ink disabled:opacity-50"
                      >
                        {busyId === order.id ? 'Updating...' : meta.nextLabel}
                      </button>
                    )}
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}

      <OrderDetailDrawer
        orderId={selectedOrderId}
        onClose={() => setSelectedOrderId(null)}
        onUpdated={() => void fetchOrders()}
      />
    </section>
  )
}
