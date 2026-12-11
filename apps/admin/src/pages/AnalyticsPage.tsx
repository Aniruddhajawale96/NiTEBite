import { useCallback, useEffect, useState } from 'react'
import { analyticsApi, formatINR } from '../lib/api'
import { useToast } from '../context/ToastContext'
import type { AnalyticsSummary, PopularItem, RevenuePoint } from '../types/api'

function isoDaysAgo(days: number): string {
  const d = new Date(Date.now() - days * 86400000)
  return d.toISOString().slice(0, 10)
}

function RevenueChart({ data }: { data: RevenuePoint[] }) {
  if (!data || data.length === 0) {
    return (
      <div className="flex h-[220px] items-center justify-center font-mono text-[12px] text-muted">
        No non-cancelled revenue in selected date range.
      </div>
    )
  }

  const width = 640
  const height = 220
  const padX = 44
  const padY = 26
  const maxRev = Math.max(...data.map((d) => Number(d.revenue) || 0), 1)

  const points = data.map((d, i) => {
    const x = data.length === 1 ? width / 2 : padX + (i / (data.length - 1)) * (width - padX * 2)
    const y = height - padY - ((Number(d.revenue) || 0) / maxRev) * (height - padY * 2)
    return { x, y, ...d }
  })

  const polyline = points.map((p) => `${p.x},${p.y}`).join(' ')
  const area =
    points.length > 1
      ? `${points[0].x},${height - padY} ${polyline} ${points[points.length - 1].x},${height - padY}`
      : ''

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="h-[220px] w-full overflow-visible" role="img" aria-label="Daily revenue chart">
      <line x1={padX} y1={height - padY} x2={width - padX} y2={height - padY} stroke="rgba(17,17,17,0.18)" />
      <line x1={padX} y1={padY} x2={width - padX} y2={padY} stroke="rgba(17,17,17,0.08)" strokeDasharray="4 4" />
      <text x={4} y={padY + 4} fill="#666666" fontSize="10" fontFamily="Space Mono, monospace">
        {formatINR(maxRev)}
      </text>
      <text x={4} y={height - padY} fill="#666666" fontSize="10" fontFamily="Space Mono, monospace">
        ₹0
      </text>

      {area && <polygon points={area} fill="rgba(218,7,17,0.12)" />}
      {points.length > 1 && (
        <polyline fill="none" stroke="#da0711" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" points={polyline} />
      )}

      {points.map((p) => (
        <g key={p.date}>
          <circle cx={p.x} cy={p.y} r="5" fill="#ffca3a" stroke="#111111" strokeWidth="2">
            <title>{`${p.date}: ${formatINR(p.revenue)} (${p.order_count} orders)`}</title>
          </circle>
          <text
            x={p.x}
            y={height - 6}
            textAnchor="middle"
            fill="#666666"
            fontSize="10"
            fontFamily="Space Mono, monospace"
          >
            {p.date.slice(5)}
          </text>
        </g>
      ))}
    </svg>
  )
}

export default function AnalyticsPage() {
  const { push } = useToast()
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null)
  const [revenue, setRevenue] = useState<RevenuePoint[]>([])
  const [popular, setPopular] = useState<PopularItem[]>([])
  const [fromDate, setFromDate] = useState(() => isoDaysAgo(7))
  const [toDate, setToDate] = useState(() => isoDaysAgo(0))
  const [loading, setLoading] = useState(true)

  const loadAnalytics = useCallback(async () => {
    setLoading(true)
    try {
      const [sum, rev, pop] = await Promise.all([
        analyticsApi.summary(),
        analyticsApi.revenue(fromDate, toDate),
        analyticsApi.popularItems(8),
      ])
      setSummary(sum)
      setRevenue(rev || [])
      setPopular(pop || [])
    } catch (err) {
      push({ title: 'Failed to load analytics', message: err instanceof Error ? err.message : 'Error', tone: 'error' })
    } finally {
      setLoading(false)
    }
  }, [fromDate, toDate, push])

  useEffect(() => {
    void loadAnalytics()
  }, [loadAnalytics])

  const maxOrdered = Math.max(...popular.map((p) => Number(p.total_ordered) || 0), 1)

  const kpis = [
    { label: 'Orders Today', value: summary?.orders_today ?? 0, accent: 'text-ink' },
    { label: 'Revenue Today', value: formatINR(summary?.revenue_today ?? 0), accent: 'text-nb-red' },
    { label: 'Active Orders', value: summary?.active_orders ?? 0, accent: 'text-ink' },
    { label: 'Total Customers', value: summary?.total_customers ?? 0, accent: 'text-ink' },
  ]

  return (
    <section aria-label="Analytics dashboard">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="m-0 font-brand text-[clamp(28px,3.5vw,42px)] leading-none tracking-[-0.03em] text-ink uppercase">
            ANALYTICS
          </h1>
          <p className="m-0 mt-1.5 font-mono text-[12px] text-muted">
            Daily KPIs, revenue trend, and top-selling dishes
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            aria-label="From date"
            className="h-10 rounded-full border-[1.5px] border-black/15 bg-paper px-3 font-mono text-[12px]"
          />
          <span className="font-mono text-[12px] text-muted">to</span>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            aria-label="To date"
            className="h-10 rounded-full border-[1.5px] border-black/15 bg-paper px-3 font-mono text-[12px]"
          />
          <button
            type="button"
            onClick={() => void loadAnalytics()}
            className="h-10 cursor-pointer rounded-full border-[1.5px] border-ink bg-paper px-4 font-body text-[13px] font-semibold text-ink uppercase hover:bg-ink hover:text-cream"
          >
            Refresh
          </button>
        </div>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
        {kpis.map((k) => (
          <div key={k.label} className="rounded-2xl border-[1.5px] border-black/15 bg-paper p-5">
            <p className="m-0 font-mono text-[11px] font-bold tracking-[0.06em] text-muted uppercase">
              {k.label}
            </p>
            <p className={`m-0 mt-2 font-brand text-[34px] leading-none ${k.accent}`}>
              {loading && !summary ? '...' : k.value}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.4fr_1fr]">
        <div className="rounded-2xl border-[1.5px] border-black/15 bg-paper p-5">
          <h2 className="m-0 mb-4 font-brand text-[22px] text-ink uppercase">
            Revenue Breakdown
          </h2>
          <RevenueChart data={revenue} />
          {revenue.length > 0 && (
            <div className="mt-4 overflow-x-auto border-t border-black/10 pt-3">
              <table className="w-full border-collapse text-left font-mono text-[12px]">
                <thead>
                  <tr className="text-muted">
                    <th className="py-1.5">Date</th>
                    <th className="py-1.5">Orders</th>
                    <th className="py-1.5 text-right">Revenue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/10">
                  {revenue.map((r) => (
                    <tr key={r.date}>
                      <td className="py-1.5">{r.date}</td>
                      <td className="py-1.5">{r.order_count}</td>
                      <td className="py-1.5 text-right font-bold text-nb-red">{formatINR(r.revenue)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="rounded-2xl border-[1.5px] border-black/15 bg-paper p-5">
          <h2 className="m-0 mb-4 font-brand text-[22px] text-ink uppercase">
            Popular Dishes
          </h2>
          {popular.length === 0 ? (
            <p className="py-10 text-center font-mono text-[12px] text-muted">
              No completed item orders yet.
            </p>
          ) : (
            <div className="flex flex-col gap-3">
              {popular.map((p, idx) => {
                const pct = Math.max(8, Math.round((Number(p.total_ordered) / maxOrdered) * 100))
                return (
                  <div key={p.id}>
                    <div className="mb-1 flex items-center justify-between gap-2 font-body text-[14px]">
                      <span className="font-bold text-ink uppercase">
                        #{idx + 1} {p.name}
                      </span>
                      <span className="font-mono text-[12px] font-bold text-nb-red">
                        {p.total_ordered} sold
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-card">
                      <div className="h-full rounded-full bg-nb-red" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
