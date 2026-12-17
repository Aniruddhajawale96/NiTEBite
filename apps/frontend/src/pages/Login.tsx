import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { authApi } from '../lib/api'
import { navigate } from '../lib/router'

function normPhone(phone: string): string {
  return phone.replace(/\s/g, '')
}

export default function Login() {
  const { sendOtp, verifyOtp, loading } = useAuth()
  const [step, setStep] = useState<'phone' | 'otp'>('phone')
  const [phone, setPhone] = useState('')
  const [otp, setOtp] = useState('')
  const [devOtp, setDevOtp] = useState('')
  const [showDevOtp, setShowDevOtp] = useState(false)
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  const [verifying, setVerifying] = useState(false)
  const redirect = new URLSearchParams(window.location.search).get('redirect') || '/menu'

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    const p = normPhone(phone)
    if (!/^\+?[1-9]\d{9,14}$/.test(p)) {
      setError('Enter a valid phone number.')
      return
    }
    setSending(true)
    try {
      await sendOtp(p)
      setStep('otp')
      try {
        const peek = await authApi.devPeekOtp(p)
        setDevOtp(peek.otp)
        setShowDevOtp(true)
      } catch {
        // dev peek unavailable in production; user enters OTP manually
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to send OTP. Try again.')
    } finally {
      setSending(false)
    }
  }

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    const p = normPhone(phone)
    const code = otp.replace(/\s/g, '')
    if (!code || code.length !== 6 || !/^\d{6}$/.test(code)) {
      setError('Enter a 6-digit OTP.')
      return
    }
    setVerifying(true)
    try {
      await verifyOtp(p, code)
      navigate(redirect)
    } catch (err: any) {
      setError(err?.message || 'Invalid OTP. Try again.')
    } finally {
      setVerifying(false)
    }
  }

  return (
    <main className="flex min-h-[60vh] items-center justify-center bg-cream px-8 py-[clamp(40px,6vw,100px)]">
      <div className="max-w-[430px] w-full">
        <div className="mb-8 text-center">
          <span className="block text-[13px] font-bold tracking-[0.12em] text-mustard uppercase">
            SIGN IN
          </span>
          <h1 className="m-0 mt-2 font-brand text-[clamp(32px,5vw,56px)] font-normal leading-none tracking-[-0.03em] text-ink uppercase">
            Nitebite
          </h1>
          <p className="mt-3 font-body text-[15px] leading-[1.5] text-muted">
            Enter your phone number to receive a one-time passcode.
          </p>
        </div>

        <div className="rounded-[20px] border border-black/[0.08] bg-white p-[clamp(24px,4vw,36px)] shadow-sm">
          {step === 'phone' ? (
            <>
              <form onSubmit={handleSendOtp} className="space-y-5">
                <div>
                  <label className="block mb-2 font-body text-[14px] font-semibold text-ink">
                    Phone number
                  </label>
                  <input
                    autoComplete="off"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full h-[48px] rounded-full border border-black/15 bg-transparent pr-10 pl-5 font-body text-[15px] text-ink outline-none focus:border-ink transition-colors"
                  />
                </div>
                {showDevOtp && devOtp && (
                  <div className="flex items-center gap-2 p-3 rounded-full border border-mustard/30 bg-mustard/10">
                    <span className="text-[12px] font-bold text-nb-red">💡 Dev OTP:</span>
                    <span className="font-mono text-[13px] text-ink">{devOtp}</span>
                    <button
                      type="button"
                      onClick={() => setOtp(devOtp)}
                      className="ml-auto text-[12px] font-bold text-mustard underline underline-offset-2 hover:text-nb-red"
                    >
                      Auto-fill
                    </button>
                  </div>
                )}
                {error && (
                  <p className="m-0 font-body text-[13px] text-nb-red">{error}</p>
                )}
                <button
                  type="submit"
                  disabled={sending}
                  className="w-full min-h-[52px] rounded-full border-0 bg-nb-red font-body text-[16px] font-semibold leading-none text-cream no-underline transition-colors duration-150 hover:bg-ink disabled:bg-black/20 disabled:text-ink/40 disabled:cursor-not-allowed"
                >
                  {sending ? 'Sending…' : 'SEND OTP'}
                </button>
              </form>
            </>
          ) : (
            <>
              <form onSubmit={handleVerifyOtp} className="space-y-5">
                <div>
                  <label className="block mb-2 font-body text-[14px] font-semibold text-ink">
                    6-digit OTP
                  </label>
                  <p className="mb-3 font-body text-[13px] text-muted">
                    Sent to <span className="font-semibold text-ink">{phone}</span>
                  </p>
                  <input
                    autoComplete="one-time-code"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    maxLength={6}
                    placeholder="••• •••"
                    className="w-full h-[48px] rounded-full border border-black/15 bg-transparent pl-5 pr-5 font-body text-[16px] font-semibold text-ink tracking-widest outline-none focus:border-ink transition-colors"
                  />
                </div>
                {error && (
                  <p className="m-0 font-body text-[13px] text-nb-red">{error}</p>
                )}
                <button
                  type="submit"
                  disabled={verifying}
                  className="w-full min-h-[52px] rounded-full border-0 bg-nb-red font-body text-[16px] font-semibold leading-none text-cream no-underline transition-colors duration-150 hover:bg-ink disabled:bg-black/20 disabled:text-ink/40 disabled:cursor-not-allowed"
                >
                  {verifying ? 'Verifying…' : 'VERIFY & ENTER'}
                </button>
                <p className="text-center font-body text-[13px] text-muted no-underline underline underline-offset-4 hover:text-ink cursor-pointer" onClick={() => setStep('phone')}>
                  ← Use a different phone
                </p>
              </form>
            </>
          )}
        </div>

        <p className="mt-6 text-center font-body text-[12px] text-muted">
          {loading ? 'Signing you in…' : ''}
        </p>
      </div>
    </main>
  )
}
