import React, { useState } from 'react'
import { authApi } from '../lib/api'
import { useAuth } from '../context/AuthContext'

const STAFF_PRESETS = [
  { label: 'Admin Owner', phone: '+919999999999', badge: 'ADMIN' },
  { label: 'Kitchen Staff', phone: '+918888888888', badge: 'KITCHEN' },
] as const

export default function LoginPage() {
  const { loginWithOtp } = useAuth()
  const [phone, setPhone] = useState('+919999999999')
  const [otp, setOtp] = useState('')
  const [step, setStep] = useState<'phone' | 'otp'>('phone')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')

  const handleSendOtp = async (e?: React.FormEvent) => {
    e?.preventDefault()
    setError('')
    setInfo('')
    const trimmed = phone.trim()
    if (!trimmed) {
      setError('Enter your registered staff phone number.')
      return
    }
    setBusy(true)
    try {
      await authApi.sendOtp(trimmed)
      setStep('otp')
      setInfo(`OTP sent to ${trimmed}.`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send OTP.')
    } finally {
      setBusy(false)
    }
  }

  const handleDevFillOtp = async () => {
    setError('')
    setBusy(true)
    try {
      const res = await authApi.devPeekOtp(phone.trim())
      setOtp(res.otp)
      setInfo(`Dev OTP auto-filled for ${res.phone}.`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Dev OTP endpoint unavailable.')
    } finally {
      setBusy(false)
    }
  }

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setInfo('')
    if (otp.trim().length < 4) {
      setError('Enter the 6-digit OTP.')
      return
    }
    setBusy(true)
    try {
      await loginWithOtp(phone.trim(), otp.trim())
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verification failed.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-cream px-4 py-10">
      <div className="w-full max-w-[460px] rounded-[24px] border-2 border-ink bg-paper p-7 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.22)] max-[480px]:p-5">
        <div className="mb-6 flex items-center justify-between gap-3 border-b border-black/10 pb-5">
          <div>
            <span className="inline-block rounded-full bg-nb-red px-2.5 py-1 font-mono text-[10px] font-bold tracking-[0.12em] text-cream uppercase">
              ISOLATED PORTAL · :3001
            </span>
            <h1 className="m-0 mt-2 font-brand text-[34px] leading-none tracking-[-0.03em] text-ink uppercase">
              NITEBITE OPS
            </h1>
            <p className="m-0 mt-1 font-body text-[14px] font-light text-muted">
              Admin &amp; Kitchen Staff Access Only
            </p>
          </div>
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-ink font-brand text-[20px] text-mustard">
            NB
          </div>
        </div>

        <div className="mb-5">
          <p className="m-0 mb-2 font-mono text-[11px] font-bold tracking-[0.06em] text-muted uppercase">
            Seeded Staff Presets
          </p>
          <div className="grid grid-cols-2 gap-2">
            {STAFF_PRESETS.map((preset) => {
              const selected = phone.trim() === preset.phone
              return (
                <button
                  key={preset.phone}
                  type="button"
                  onClick={() => {
                    setPhone(preset.phone)
                    setStep('phone')
                    setOtp('')
                    setError('')
                    setInfo('')
                  }}
                  className={`flex cursor-pointer flex-col items-start rounded-xl border-[1.5px] px-3 py-2 text-left transition-colors ${
                    selected
                      ? 'border-ink bg-ink text-cream'
                      : 'border-black/15 bg-card/70 text-ink hover:border-ink'
                  }`}
                >
                  <span className="font-body text-[13px] font-bold tracking-[0.04em] uppercase">
                    {preset.label}
                  </span>
                  <span className={`font-mono text-[11px] ${selected ? 'text-mustard' : 'text-muted'}`}>
                    {preset.phone} · {preset.badge}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-4 rounded-xl border border-nb-red/40 bg-red-50 px-3.5 py-2.5 font-mono text-[12px] text-nb-red"
          >
            {error}
          </div>
        )}
        {info && (
          <div className="mb-4 rounded-xl border border-emerald-700/30 bg-emerald-50 px-3.5 py-2.5 font-mono text-[12px] text-emerald-900">
            {info}
          </div>
        )}

        {step === 'phone' ? (
          <form onSubmit={handleSendOtp} className="flex flex-col gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-body text-[12px] font-bold tracking-[0.08em] text-muted uppercase">
                Staff Phone Number
              </span>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+919999999999"
                required
                className="h-12 rounded-xl border-[1.5px] border-black/20 bg-white px-4 font-mono text-[15px] text-ink outline-none focus:border-ink"
              />
            </label>
            <button
              type="submit"
              disabled={busy}
              className="flex h-12 cursor-pointer items-center justify-center rounded-full border-0 bg-nb-red font-body text-[16px] font-semibold tracking-[0.06em] text-cream uppercase transition-colors hover:bg-ink disabled:cursor-not-allowed disabled:opacity-60"
            >
              {busy ? 'Sending OTP...' : 'Send OTP →'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="flex flex-col gap-4">
            <div className="flex items-center justify-between rounded-xl bg-card px-3.5 py-2.5">
              <span className="font-mono text-[13px] text-ink">{phone}</span>
              <button
                type="button"
                onClick={() => {
                  setStep('phone')
                  setOtp('')
                  setError('')
                  setInfo('')
                }}
                className="cursor-pointer border-0 bg-transparent p-0 font-body text-[12px] font-semibold text-nb-red underline"
              >
                Change
              </button>
            </div>

            <label className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-body text-[12px] font-bold tracking-[0.08em] text-muted uppercase">
                  6-Digit OTP
                </span>
                <button
                  type="button"
                  onClick={handleDevFillOtp}
                  disabled={busy}
                  className="cursor-pointer rounded-full border border-black/20 bg-mustard/60 px-2.5 py-0.5 font-mono text-[11px] font-bold text-ink hover:bg-mustard"
                >
                  ⚡ Dev Quick-Fill OTP
                </button>
              </div>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="123456"
                autoFocus
                required
                className="h-12 rounded-xl border-[1.5px] border-black/20 bg-white px-4 font-mono text-[20px] tracking-[0.25em] text-ink outline-none focus:border-ink"
              />
            </label>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => void handleSendOtp()}
                disabled={busy}
                className="h-12 cursor-pointer rounded-full border-[1.5px] border-black/20 bg-transparent px-4 font-body text-[14px] font-semibold text-ink uppercase hover:border-ink"
              >
                Resend
              </button>
              <button
                type="submit"
                disabled={busy}
                className="flex h-12 flex-1 cursor-pointer items-center justify-center rounded-full border-0 bg-nb-red font-body text-[16px] font-semibold tracking-[0.06em] text-cream uppercase transition-colors hover:bg-ink disabled:cursor-not-allowed disabled:opacity-60"
              >
                {busy ? 'Verifying...' : 'Verify & Sign In →'}
              </button>
            </div>
          </form>
        )}

        <p className="m-0 mt-6 border-t border-black/10 pt-4 text-center font-mono text-[11px] text-muted">
          Customer accounts are blocked. Unauthorized access is logged.
        </p>
      </div>
    </main>
  )
}
