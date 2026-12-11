import React, { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import type { UserRole } from '../types/api'

export type AdminTabId = 'orders' | 'menu' | 'images' | 'coupons' | 'customers' | 'staff' | 'analytics'
export type WsStatus = 'connected' | 'connecting' | 'disconnected'

interface NavItem {
  id: AdminTabId
  label: string
  roles: UserRole[]
  badgeKey?: 'activeOrders'
}

const NAV_ITEMS: NavItem[] = [
  { id: 'orders', label: 'Live Orders', roles: ['admin', 'kitchen_staff'], badgeKey: 'activeOrders' },
  { id: 'menu', label: 'Menu & Categories', roles: ['admin'] },
  { id: 'images', label: 'Images Library', roles: ['admin'] },
  { id: 'coupons', label: 'Coupons', roles: ['admin'] },
  { id: 'customers', label: 'Customers', roles: ['admin'] },
  { id: 'staff', label: 'Staff', roles: ['admin'] },
  { id: 'analytics', label: 'Analytics', roles: ['admin'] },
]

interface LayoutShellProps {
  activeTab: AdminTabId
  onSelectTab: (tab: AdminTabId) => void
  wsStatus: WsStatus
  activeOrdersCount: number
  children: React.ReactNode
}

export default function LayoutShell({
  activeTab,
  onSelectTab,
  wsStatus,
  activeOrdersCount,
  children,
}: LayoutShellProps) {
  const { user, logout } = useAuth()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const visibleTabs = NAV_ITEMS.filter((item) => user && item.roles.includes(user.role))

  const wsBadge = {
    connected: { label: 'WS LIVE', dot: 'bg-emerald-500', cls: 'bg-emerald-950/10 text-emerald-900 border-emerald-700/30' },
    connecting: { label: 'WS CONNECTING', dot: 'bg-amber-500', cls: 'bg-amber-500/15 text-amber-900 border-amber-700/30' },
    disconnected: { label: 'WS RECONNECTING', dot: 'bg-nb-red', cls: 'bg-nb-red/10 text-nb-red border-nb-red/30' },
  }[wsStatus]

  const navContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        <div className="mb-5 flex items-center justify-between rounded-2xl bg-ink px-4 py-3 text-cream">
          <div>
            <p className="m-0 font-brand text-[20px] leading-none tracking-[-0.02em] text-mustard uppercase">
              NITEBITE
            </p>
            <p className="m-0 mt-1 font-mono text-[10px] tracking-[0.08em] text-cream/70 uppercase">
              Operations Portal
            </p>
          </div>
          <span className="rounded-full bg-nb-red px-2 py-0.5 font-mono text-[10px] font-bold text-cream">
            :3001
          </span>
        </div>

        <nav aria-label="Admin sections" className="flex flex-col gap-1.5">
          {visibleTabs.map((item) => {
            const active = activeTab === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectTab(item.id)
                  setMobileMenuOpen(false)
                }}
                aria-current={active ? 'page' : undefined}
                className={`flex w-full cursor-pointer items-center justify-between rounded-xl border-[1.5px] px-3.5 py-2.5 text-left font-body text-[15px] font-semibold tracking-[0.04em] uppercase transition-colors ${
                  active
                    ? 'border-ink bg-nb-red text-cream'
                    : 'border-transparent bg-transparent text-ink hover:border-black/10 hover:bg-card'
                }`}
              >
                <span>{item.label}</span>
                {item.badgeKey === 'activeOrders' && activeOrdersCount > 0 && (
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-[11px] font-bold tabular-nums ${
                      active ? 'bg-mustard text-ink' : 'bg-ink text-cream'
                    }`}
                  >
                    {activeOrdersCount}
                  </span>
                )}
              </button>
            )
          })}
        </nav>
      </div>

      <div className="mt-6 rounded-2xl border border-black/10 bg-card/80 p-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-full bg-ink px-2 py-0.5 font-mono text-[10px] font-bold tracking-[0.06em] text-mustard uppercase">
            {user?.role?.replace('_', ' ')}
          </span>
          <span className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[10px] font-bold ${wsBadge.cls}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${wsBadge.dot}`} />
            {wsBadge.label}
          </span>
        </div>
        <p className="m-0 mt-2 truncate font-body text-[15px] font-bold text-ink">
          {user?.name || 'Staff Member'}
        </p>
        <p className="m-0 font-mono text-[11px] text-muted">{user?.phone}</p>
        <button
          type="button"
          onClick={logout}
          className="mt-3 w-full cursor-pointer rounded-full border-[1.5px] border-ink bg-paper py-1.5 font-body text-[13px] font-semibold tracking-[0.05em] text-ink uppercase transition-colors hover:bg-ink hover:text-cream"
        >
          Sign Out
        </button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-cream text-ink lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="hidden border-r border-black/10 bg-paper lg:sticky lg:top-0 lg:block lg:h-screen lg:overflow-y-auto">
        {navContent}
      </aside>

      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-black/10 bg-paper px-4 py-3 lg:hidden">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle navigation"
            aria-expanded={mobileMenuOpen}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-black/15 bg-card font-body text-[18px] text-ink"
          >
            ☰
          </button>
          <span className="font-brand text-[20px] tracking-[-0.02em] text-ink uppercase">
            NITEBITE OPS
          </span>
        </div>
        <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] font-bold ${wsBadge.cls}`}>
          <span className={`h-1.5 w-1.5 rounded-full ${wsBadge.dot}`} />
          {wsBadge.label}
        </span>
      </div>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div className="w-[270px] max-w-[85vw] border-r border-black/15 bg-paper shadow-2xl">
            {navContent}
          </div>
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setMobileMenuOpen(false)}
            className="flex-1 cursor-pointer border-0 bg-black/45"
          />
        </div>
      )}

      <main className="min-w-0 p-6 max-[640px]:p-4">{children}</main>
    </div>
  )
}
