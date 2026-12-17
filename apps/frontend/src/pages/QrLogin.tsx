import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { qrApi } from '../lib/api'
import { navigate } from '../lib/router'

export default function QrLogin() {
  const { loginWithTokens, loading } = useAuth()
  const [status, setStatus] = useState<'idle' | 'validating' | 'ok' | 'expired'>('idle')
  const [error, setError] = useState('')

  useEffect(() => {
    const search = new URLSearchParams(window.location.search)
    const t = search.get('token') || ''
    if (!t) {
      setStatus('expired')
      return
    }
    ;(async () => {
      setStatus('validating')
      try {
        const tokens = await qrApi.validate(t)
        await loginWithTokens(tokens)
        setStatus('ok')
        navigate('/menu')
      } catch (err: any) {
        setStatus('expired')
        setError(err?.message || 'This QR code is invalid or has expired.')
      }
    })()
  }, [])

  return (
    <main className="flex min-h-[60vh] items-center justify-center bg-cream px-8 py-[clamp(40px,6vw,100px)]">
      <div className="max-w-[430px] w-full">
        <div className="mb-8 text-center">
          <span className="block text-[13px] font-bold tracking-[0.12em] text-mustard uppercase">
            QR LOGIN
          </span>
          <h1 className="m-0 mt-2 font-brand text-[clamp(32px,5vw,56px)] font-normal leading-none tracking-[-0.03em] text-ink uppercase">
            Scan & Sign In
          </h1>
        </div>

        <div className="rounded-[20px] border border-black/[0.08] bg-white p-[clamp(24px,4vw,36px)] shadow-sm text-center">
          {status === 'validating' && (
            <div className="flex flex-col items-center gap-4">
              <span className="font-body text-[15px] text-ink">Validating QR code…</span>
            </div>
          )}
          {status === 'ok' && (
            <div className="flex flex-col items-center gap-3">
              <span className="text-[48px]" aria-hidden="true">✅</span>
              <p className="m-0 font-body text-[15px] text-nb-red font-semibold">
                Logged in successfully.
              </p>
              <p className="m-0 mt-2 font-body text-[13px] text-muted">
                Redirecting to menu…
              </p>
            </div>
          )}
          {status === 'expired' && (
            <div className="flex flex-col items-center gap-4">
              <span className="text-[48px]" aria-hidden="true">⚠️</span>
              <p className="m-0 font-body text-[15px] font-semibold text-nb-red">
                Invalid or expired QR code
              </p>
              {error && <p className="m-0 font-body text-[13px] text-muted">{error}</p>}
              <a
                href="/login"
                className="inline-flex min-h-[44px] items-center justify-center rounded-full border-0 bg-nb-red px-6 font-body text-[14px] font-semibold text-cream no-underline transition-colors hover:bg-ink"
              >
                Sign in with OTP
              </a>
            </div>
          )}
          {status === 'idle' && (
            <div className="flex flex-col items-center gap-4">
              <span className="text-[48px]" aria-hidden="true">📱</span>
              <p className="m-0 font-body text-[15px] text-muted">No QR token found.</p>
              <a
                href="/login"
                className="inline-flex min-h-[44px] items-center justify-center rounded-full border-0 bg-nb-red px-6 font-body text-[14px] font-semibold text-cream no-underline transition-colors hover:bg-ink"
              >
                Sign in with OTP
              </a>
            </div>
          )}
        </div>

        {loading && (
          <p className="mt-6 text-center font-body text-[12px] text-muted">Signing you in…</p>
        )}
      </div>
    </main>
  )
}
