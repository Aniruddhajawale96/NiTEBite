import React, { useEffect, useState } from 'react'
import ModalDialog from './ModalDialog'
import { formatDateTime, formatINR, ordersApi, staffApi } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import type { AdminOrderResponse, OrderStatus, PaymentStatus, ProfileResponse } from '../types/api'

export interface OrderStatusMeta {
  label: string
  cls: string
  next: OrderStatus | null
  nextLabel: string | null
}

export const ORDER_STATUS_META: Record<OrderStatus, OrderStatusMeta> = {
  placed: { label: 'Placed', cls: 'bg-amber-100 text-amber-900 border-amber-400', next: 'confirmed', nextLabel: 'Confirm Order' },
  confirmed: { label: 'Confirmed', cls: 'bg-sky-100 text-sky-900 border-sky-400', next: 'preparing', nextLabel: 'Start Preparing' },
  preparing: { label: 'Preparing', cls: 'bg-purple-100 text-purple-900 border-purple-400', next: 'out_for_delivery', nextLabel: 'Dispatch' },
  out_for_delivery: { label: 'Out for Delivery', cls: 'bg-orange-100 text-orange-950 border-orange-400', next: 'delivered', nextLabel: 'Mark Delivered' },
  delivered: { label: 'Delivered', cls: 'bg-emerald-100 text-emerald-950 border-emerald-500', next: null, nextLabel: null },
  cancelled: { label: 'Cancelled', cls: 'bg-red-100 text-red-900 border-red-400', next: null, nextLabel: null },
}

export const PAYMENT_STATUS_META: Record<PaymentStatus, { label: string; cls: string }> = {
  pending: { label: 'Pending', cls: 'bg-amber-100 text-amber-900' },
  paid: { label: 'Paid', cls: 'bg-emerald-100 text-emerald-900' },
  failed: { label: 'Failed', cls: 'bg-red-100 text-red-900' },
  refunded: { label: 'Refunded', cls: 'bg-slate-200 text-slate-900' },
}

interface OrderDetailDrawerProps {
  orderId: string | null
  onClose: () => void
  onUpdated?: () => void
}

export default function OrderDetailDrawer({ orderId, onClose, onUpdated }: OrderDetailDrawerProps) {
  const { isAdmin } = useAuth()
  const { push } = useToast()

  const [order, setOrder] = useState<AdminOrderResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [savingStatus, setSavingStatus] = useState(false)
  const [savingAgent, setSavingAgent] = useState(false)

  const [statusVal, setStatusVal] = useState<OrderStatus>('placed')
  const [paymentVal, setPaymentVal] = useState<PaymentStatus>('pending')
  const [etaVal, setEtaVal] = useState('')
  const [agents, setAgents] = useState<ProfileResponse[]>([])
  const [selectedAgentId, setSelectedAgentId] = useState('')

  useEffect(() => {
    if (!orderId) {
      setOrder(null)
      return
    }
    let cancelled = false
    setLoading(true)
    setError('')

    Promise.all([
      ordersApi.detail(orderId),
      isAdmin ? staffApi.list().catch((): ProfileResponse[] => []) : Promise.resolve([] as ProfileResponse[]),
    ])
      .then(([detail, staffList]) => {
        if (cancelled) return
        setOrder(detail)
        setStatusVal(detail.status)
        setPaymentVal(detail.payment_status)
        setEtaVal(detail.estimated_delivery_time != null ? String(detail.estimated_delivery_time) : '')
        setSelectedAgentId(detail.assigned_agent_id || '')
        const activeAgents = staffList.filter((s) => s.role === 'delivery_agent' && s.is_active)
        setAgents(activeAgents)
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to load order details.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [orderId, isAdmin])

  const handleSaveStatus = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!order) return
    setSavingStatus(true)
    try {
      const updated = await ordersApi.updateStatus(order.id, {
        status: statusVal,
        payment_status: paymentVal,
        estimated_delivery_time: etaVal.trim() !== '' ? Number(etaVal) : null,
      })
      setOrder(updated)
      setStatusVal(updated.status)
      setPaymentVal(updated.payment_status)
      setEtaVal(updated.estimated_delivery_time != null ? String(updated.estimated_delivery_time) : '')
      push({ title: 'Order Updated', message: `${updated.order_number} → ${updated.status}`, tone: 'success' })
      onUpdated?.()
    } catch (err) {
      push({ title: 'Update Failed', message: err instanceof Error ? err.message : 'Error', tone: 'error' })
    } finally {
      setSavingStatus(false)
    }
  }

  const handleAssignAgent = async () => {
    if (!order || !selectedAgentId) return
    setSavingAgent(true)
    try {
      const updated = await ordersApi.assignAgent(order.id, selectedAgentId)
      setOrder(updated)
      push({
        title: 'Agent Assigned',
        message: `${updated.delivery_agent?.name || updated.delivery_agent?.phone || 'Agent'} assigned to ${updated.order_number}`,
        tone: 'success',
      })
      onUpdated?.()
    } catch (err) {
      push({ title: 'Assignment Failed', message: err instanceof Error ? err.message : 'Error', tone: 'error' })
    } finally {
      setSavingAgent(false)
    }
  }

  const addr = order?.delivery_address

  return (
    <ModalDialog
      open={Boolean(orderId)}
      onClose={onClose}
      title={order ? `Order ${order.order_number}` : 'Order Details'}
      subtitle={order ? `Placed ${formatDateTime(order.placed_at)}` : undefined}
      maxWidth="max-w-[860px]"
    >
      {loading && (
        <div className="py-12 text-center font-mono text-[13px] text-muted">Loading order details...</div>
      )}
      {error && !loading && (
        <div className="rounded-xl border border-nb-red/40 bg-red-50 p-4 font-mono text-[13px] text-nb-red">
          {error}
        </div>
      )}

      {order && !loading && (
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <form onSubmit={handleSaveStatus} className="rounded-2xl border border-black/10 bg-paper p-4">
              <h2 className="m-0 mb-3 font-body text-[13px] font-bold tracking-[0.08em] text-muted uppercase">
                Order Progression &amp; Payment
              </h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <label className="flex flex-col gap-1">
                  <span className="font-mono text-[11px] text-muted uppercase">Status</span>
                  <select
                    value={statusVal}
                    onChange={(e) => setStatusVal(e.target.value as OrderStatus)}
                    className="h-10 rounded-xl border border-black/20 bg-white px-2.5 font-body text-[14px] text-ink"
                  >
                    {Object.entries(ORDER_STATUS_META).map(([k, v]) => (
                      <option key={k} value={k}>{v.label}</option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-mono text-[11px] text-muted uppercase">Payment</span>
                  <select
                    value={paymentVal}
                    onChange={(e) => setPaymentVal(e.target.value as PaymentStatus)}
                    className="h-10 rounded-xl border border-black/20 bg-white px-2.5 font-body text-[14px] text-ink"
                  >
                    {Object.entries(PAYMENT_STATUS_META).map(([k, v]) => (
                      <option key={k} value={k}>{v.label}</option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-mono text-[11px] text-muted uppercase">ETA (mins)</span>
                  <input
                    type="number"
                    min="1"
                    max="240"
                    value={etaVal}
                    onChange={(e) => setEtaVal(e.target.value)}
                    placeholder="25"
                    className="h-10 rounded-xl border border-black/20 bg-white px-3 font-mono text-[13px] text-ink"
                  />
                </label>
              </div>
              <button
                type="submit"
                disabled={savingStatus}
                className="mt-3 h-10 cursor-pointer rounded-full border-0 bg-nb-red px-5 font-body text-[14px] font-semibold tracking-[0.04em] text-cream uppercase transition-colors hover:bg-ink disabled:opacity-50"
              >
                {savingStatus ? 'Saving...' : 'Save Order Status'}
              </button>
            </form>

            <div className="flex flex-col justify-between gap-3 rounded-2xl border border-black/10 bg-paper p-4">
              <div>
                <h2 className="m-0 mb-2 font-body text-[13px] font-bold tracking-[0.08em] text-muted uppercase">
                  Timeline
                </h2>
                <dl className="m-0 grid grid-cols-2 gap-x-3 gap-y-1.5 font-mono text-[11px]">
                  <dt className="text-muted">Placed:</dt>
                  <dd className="m-0 text-right text-ink">{formatDateTime(order.placed_at)}</dd>
                  <dt className="text-muted">Confirmed:</dt>
                  <dd className="m-0 text-right text-ink">{formatDateTime(order.confirmed_at)}</dd>
                  <dt className="text-muted">Delivered:</dt>
                  <dd className="m-0 text-right text-ink">{formatDateTime(order.delivered_at)}</dd>
                  <dt className="text-muted">Updated:</dt>
                  <dd className="m-0 text-right text-ink">{formatDateTime(order.updated_at)}</dd>
                </dl>
              </div>

              <div className="border-t border-black/10 pt-3">
                <h3 className="m-0 mb-2 font-body text-[12px] font-bold tracking-[0.08em] text-muted uppercase">
                  Delivery Agent
                </h3>
                {isAdmin ? (
                  <div className="flex gap-2">
                    <select
                      value={selectedAgentId}
                      onChange={(e) => setSelectedAgentId(e.target.value)}
                      className="h-10 min-w-0 flex-1 rounded-xl border border-black/20 bg-white px-2.5 font-body text-[14px] text-ink"
                    >
                      <option value="">Select delivery agent...</option>
                      {agents.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.name || a.phone} ({a.phone})
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      disabled={!selectedAgentId || savingAgent}
                      onClick={handleAssignAgent}
                      className="h-10 shrink-0 cursor-pointer rounded-full border-0 bg-ink px-4 font-body text-[13px] font-semibold tracking-[0.04em] text-cream uppercase hover:bg-nb-red disabled:opacity-45"
                    >
                      {savingAgent ? '...' : 'Assign'}
                    </button>
                  </div>
                ) : (
                  <p className="m-0 font-mono text-[12px] text-ink">
                    {order.delivery_agent
                      ? `${order.delivery_agent.name || 'Agent'} (${order.delivery_agent.phone})`
                      : 'Not assigned yet'}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-black/10 bg-paper p-4">
              <h2 className="m-0 mb-2 font-body text-[13px] font-bold tracking-[0.08em] text-muted uppercase">
                Customer
              </h2>
              <p className="m-0 font-body text-[17px] font-bold text-ink">
                {order.user?.name || 'Unnamed Customer'}
              </p>
              <p className="m-0 mt-0.5 font-mono text-[13px] text-muted">{order.user?.phone || '—'}</p>
              {order.special_instructions && (
                <div className="mt-3 rounded-xl border border-amber-400/50 bg-amber-50 p-2.5">
                  <p className="m-0 font-mono text-[10px] font-bold tracking-[0.06em] text-amber-900 uppercase">
                    Order Note
                  </p>
                  <p className="m-0 mt-0.5 font-body text-[14px] text-ink">{order.special_instructions}</p>
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-black/10 bg-paper p-4">
              <h2 className="m-0 mb-2 font-body text-[13px] font-bold tracking-[0.08em] text-muted uppercase">
                Delivery Address {addr?.label ? `· ${addr.label}` : ''}
              </h2>
              {addr ? (
                <div className="font-body text-[15px] leading-snug text-ink">
                  <p className="m-0">{addr.address_line1}</p>
                  {addr.address_line2 && <p className="m-0">{addr.address_line2}</p>}
                  {addr.landmark && (
                    <p className="m-0 mt-1 font-mono text-[12px] text-nb-red">
                      Landmark: {addr.landmark}
                    </p>
                  )}
                  <p className="m-0 mt-1 text-muted">
                    {addr.city}, {addr.state} — {addr.pincode}
                  </p>
                </div>
              ) : (
                <p className="m-0 font-mono text-[12px] text-muted">No address attached</p>
              )}
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-black/10 bg-paper">
            <div className="border-b border-black/10 px-4 py-3">
              <h2 className="m-0 font-body text-[13px] font-bold tracking-[0.08em] text-muted uppercase">
                Line Items ({order.items?.length || 0})
              </h2>
            </div>
            <div className="divide-y divide-black/10">
              {(order.items || []).map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-4 px-4 py-3">
                  <div className="flex min-w-0 items-center gap-3">
                    {item.menu_item?.image_url ? (
                      <img
                        src={item.menu_item.image_url}
                        alt={item.menu_item.name}
                        className="h-12 w-12 shrink-0 rounded-xl border border-black/10 bg-card object-cover"
                      />
                    ) : (
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-card font-mono text-[10px] text-muted">
                        NO IMG
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="m-0 truncate font-body text-[15px] font-bold text-ink uppercase">
                        {item.quantity}× {item.menu_item?.name || 'Item'}
                      </p>
                      <p className="m-0 font-mono text-[11px] text-muted">
                        Unit: {formatINR(item.unit_price)}
                      </p>
                      {item.special_instructions && (
                        <p className="m-0 mt-0.5 font-mono text-[11px] text-nb-red">
                          Note: {item.special_instructions}
                        </p>
                      )}
                    </div>
                  </div>
                  <p className="m-0 shrink-0 font-mono text-[14px] font-bold text-ink">
                    {formatINR(item.total_price)}
                  </p>
                </div>
              ))}
            </div>

            <div className="border-t border-black/10 bg-card/50 px-4 py-3">
              <div className="ml-auto flex max-w-[300px] flex-col gap-1 font-mono text-[12px]">
                <div className="flex justify-between">
                  <span className="text-muted">Subtotal</span>
                  <span>{formatINR(order.subtotal)}</span>
                </div>
                {Number(order.discount_amount) > 0 && (
                  <div className="flex justify-between text-emerald-800">
                    <span>
                      Discount {order.coupon ? `(${order.coupon.code})` : ''}
                    </span>
                    <span>-{formatINR(order.discount_amount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted">Delivery Fee</span>
                  <span>{formatINR(order.delivery_fee)}</span>
                </div>
                <div className="mt-1 flex justify-between border-t border-black/15 pt-1.5 text-[15px] font-bold text-ink">
                  <span>Total</span>
                  <span className="text-nb-red">{formatINR(order.total_amount)}</span>
                </div>
              </div>
            </div>
          </div>

          {order.rating && (
            <div className="rounded-2xl border border-mustard bg-mustard/20 p-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="m-0 font-body text-[13px] font-bold tracking-[0.08em] text-ink uppercase">
                  Customer Rating
                </h2>
                <span className="font-mono text-[14px] font-bold text-ink">
                  {'★'.repeat(order.rating.rating)}{'☆'.repeat(Math.max(0, 5 - order.rating.rating))} ({order.rating.rating}/5)
                </span>
              </div>
              {order.rating.comment && (
                <p className="m-0 mt-1.5 font-body text-[15px] text-ink">"{order.rating.comment}"</p>
              )}
            </div>
          )}
        </div>
      )}
    </ModalDialog>
  )
}
