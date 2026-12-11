import { useEffect, useRef, useState } from 'react'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ToastProvider, useToast } from './context/ToastContext'
import { formatINR, getAdminOrdersWsUrl } from './lib/api'
import LayoutShell, { type AdminTabId, type WsStatus } from './components/LayoutShell'
import LoginPage from './pages/LoginPage'
import OrdersPage from './pages/OrdersPage'
import MenuPage from './pages/MenuPage'
import ImagesPage from './pages/ImagesPage'
import CouponsPage from './pages/CouponsPage'
import CustomersPage from './pages/CustomersPage'
import StaffPage from './pages/StaffPage'
import AnalyticsPage from './pages/AnalyticsPage'
import type { AdminWsEvent } from './types/api'

function AdminDashboard() {
  const { user, loading, isAdmin } = useAuth()
  const { push } = useToast()

  const [activeTab, setActiveTab] = useState<AdminTabId>('orders')
  const [wsStatus, setWsStatus] = useState<WsStatus>('disconnected')
  const [liveEventVersion, setLiveEventVersion] = useState(0)
  const [activeOrdersCount, setActiveOrdersCount] = useState(0)
  const reconnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (!user) return
    if (!isAdmin && activeTab !== 'orders') {
      setActiveTab('orders')
    }
  }, [user, isAdmin, activeTab])

  useEffect(() => {
    if (!user) {
      setWsStatus('disconnected')
      return
    }

    let ws: WebSocket | null = null
    let closedByEffect = false

    const connect = () => {
      if (closedByEffect) return
      const url = getAdminOrdersWsUrl()
      if (!url) return

      setWsStatus('connecting')
      ws = new WebSocket(url)

      ws.onopen = () => {
        if (!closedByEffect) setWsStatus('connected')
      }

      ws.onmessage = (event: MessageEvent<string>) => {
        try {
          const msg = JSON.parse(event.data) as AdminWsEvent
          setLiveEventVersion((v) => v + 1)
          if (msg.event === 'new_order') {
            push({
              title: `New Order ${msg.order_number || ''}`,
              message: `Total ${formatINR(msg.total_amount)}`,
              tone: 'live',
              duration: 7000,
            })
          } else if (msg.event === 'order_cancelled') {
            push({
              title: 'Order Cancelled',
              message: `Order ${msg.order_id ?? ''} was cancelled by customer`,
              tone: 'warning',
              duration: 6000,
            })
          } else if (msg.event === 'order_updated') {
            push({
              title: `Order ${msg.order_number || ''} Updated`,
              message: msg.status ? `Status: ${msg.status}` : 'Delivery agent updated',
              tone: 'info',
              duration: 4000,
            })
          }
        } catch {
          // ignore non-JSON messages
        }
      }

      ws.onclose = () => {
        if (closedByEffect) return
        setWsStatus('disconnected')
        reconnectTimerRef.current = setTimeout(connect, 3000)
      }

      ws.onerror = () => {
        ws?.close()
      }
    }

    connect()

    const pingTimer = setInterval(() => {
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send('ping')
      }
    }, 25000)

    return () => {
      closedByEffect = true
      clearInterval(pingTimer)
      if (reconnectTimerRef.current) clearTimeout(reconnectTimerRef.current)
      ws?.close()
    }
  }, [user, push])

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream font-mono text-[13px] text-muted">
        Verifying operations session...
      </div>
    )
  }

  if (!user) {
    return <LoginPage />
  }

  let view
  if (activeTab === 'orders' || !isAdmin) {
    view = <OrdersPage liveEventVersion={liveEventVersion} onActiveCountChange={setActiveOrdersCount} />
  } else if (activeTab === 'menu') {
    view = <MenuPage />
  } else if (activeTab === 'images') {
    view = <ImagesPage />
  } else if (activeTab === 'coupons') {
    view = <CouponsPage />
  } else if (activeTab === 'customers') {
    view = <CustomersPage />
  } else if (activeTab === 'staff') {
    view = <StaffPage />
  } else {
    view = <AnalyticsPage />
  }

  return (
    <LayoutShell
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      wsStatus={wsStatus}
      activeOrdersCount={activeOrdersCount}
    >
      {view}
    </LayoutShell>
  )
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <AdminDashboard />
      </AuthProvider>
    </ToastProvider>
  )
}
