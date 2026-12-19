import { useCallback, useEffect, useState, type FormEvent } from 'react'
import AddressForm from '../components/AddressForm'
import { useAuth } from '../context/AuthContext'
import { getAccessToken, profileApi } from '../lib/api'
import { navigate } from '../lib/router'
import type { AddressCreate, AddressResponse } from '../types/api'

const cardClass = 'rounded-[20px] border border-black/[0.08] bg-white p-[clamp(20px,3vw,32px)] shadow-sm'

export default function Profile() {
  const { user, loading, logout, refreshUser } = useAuth()

  const [name, setName] = useState('')
  const [savingName, setSavingName] = useState(false)
  const [nameError, setNameError] = useState('')
  const [nameSaved, setNameSaved] = useState(false)

  const [addresses, setAddresses] = useState<AddressResponse[]>([])
  const [addressesLoading, setAddressesLoading] = useState(false)
  const [addressError, setAddressError] = useState('')
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)

  const [qrUrl, setQrUrl] = useState<string | null>(null)
  const [qrLoading, setQrLoading] = useState(false)
  const [qrError, setQrError] = useState('')

  useEffect(() => {
    if (!loading && !user) {
      navigate('/login?redirect=/profile')
    }
  }, [loading, user])

  useEffect(() => {
    if (user) setName(user.name ?? '')
  }, [user])

  const loadAddresses = useCallback(async () => {
    setAddressesLoading(true)
    setAddressError('')
    try {
      const list = await profileApi.listAddresses()
      setAddresses(list)
    } catch (err: unknown) {
      setAddressError(err instanceof Error ? err.message : 'Failed to load addresses.')
    } finally {
      setAddressesLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!user) {
      setAddresses([])
      return
    }
    void loadAddresses()
  }, [user, loadAddresses])

  useEffect(() => {
    if (!user) {
      setQrUrl(null)
      return
    }
    let cancelled = false
    let objectUrl: string | null = null
    ;(async () => {
      setQrLoading(true)
      setQrError('')
      try {
        const token = getAccessToken()
        const res = await fetch('/api/v1/qr/generate', {
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        })
        if (!res.ok) throw new Error('Failed to load QR code.')
        const blob = await res.blob()
        if (cancelled) return
        objectUrl = URL.createObjectURL(blob)
        setQrUrl(objectUrl)
      } catch (err: unknown) {
        if (!cancelled) setQrError(err instanceof Error ? err.message : 'Failed to load QR code.')
      } finally {
        if (!cancelled) setQrLoading(false)
      }
    })()
    return () => {
      cancelled = true
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [user])

  const handleSaveName = async (e: FormEvent) => {
    e.preventDefault()
    setNameError('')
    setNameSaved(false)
    setSavingName(true)
    try {
      await profileApi.updateProfile({ name: name.trim() || null })
      await refreshUser()
      setNameSaved(true)
    } catch (err: unknown) {
      setNameError(err instanceof Error ? err.message : 'Failed to update profile.')
    } finally {
      setSavingName(false)
    }
  }

  const handleCreateAddress = async (payload: AddressCreate) => {
    await profileApi.createAddress(payload)
    setShowAddForm(false)
    await loadAddresses()
  }

  const handleUpdateAddress = async (id: string, payload: Partial<AddressCreate>) => {
    await profileApi.updateAddress(id, payload)
    setEditingId(null)
    await loadAddresses()
  }

  const handleDeleteAddress = async (id: string) => {
    setBusyId(id)
    setAddressError('')
    try {
      await profileApi.deleteAddress(id)
      await loadAddresses()
    } catch (err: unknown) {
      setAddressError(err instanceof Error ? err.message : 'Failed to delete address.')
    } finally {
      setBusyId(null)
    }
  }

  const handleSetDefault = async (id: string) => {
    setBusyId(id)
    setAddressError('')
    try {
      await profileApi.updateAddress(id, { is_default: true })
      await loadAddresses()
    } catch (err: unknown) {
      setAddressError(err instanceof Error ? err.message : 'Failed to set default address.')
    } finally {
      setBusyId(null)
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  if (loading || !user) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center bg-cream px-8 py-20">
        <p className="m-0 font-body text-[15px] text-muted">
          {loading ? 'Loading your profile…' : 'Redirecting to sign in…'}
        </p>
      </main>
    )
  }

  return (
    <main className="mx-auto max-w-[1100px] px-8 pt-[clamp(32px,5vw,64px)] pb-[clamp(56px,7vw,96px)] max-[600px]:px-5">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="block font-body text-[13px] font-bold leading-none tracking-[0.12em] text-mustard uppercase">
            My Account
          </span>
          <h1 className="m-0 mt-2 font-brand text-[clamp(32px,5vw,56px)] font-normal leading-none tracking-[-0.03em] text-ink uppercase">
            Profile
          </h1>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full border-2 border-ink bg-transparent px-6 font-body text-[14px] font-semibold leading-none text-ink transition-colors hover:bg-ink hover:text-cream"
        >
          LOG OUT
        </button>
      </div>

      <div className="grid grid-cols-[1.4fr_1fr] items-start gap-6 max-[880px]:grid-cols-1">
        <div className="flex flex-col gap-6">
          <section className={cardClass} aria-labelledby="profile-details-heading">
            <h2 id="profile-details-heading" className="m-0 mb-5 font-brand text-[22px] leading-none tracking-[-0.02em] text-ink uppercase">
              Account Details
            </h2>
            <div className="mb-5">
              <span className="block font-body text-[11px] font-bold leading-none tracking-[0.08em] text-muted uppercase">
                Phone number
              </span>
              <p className="m-0 mt-2 font-body text-[16px] font-semibold text-ink">{user.phone}</p>
            </div>
            <form onSubmit={handleSaveName} className="flex flex-col gap-4">
              <label className="flex flex-col gap-[6px]">
                <span className="font-body text-[11px] font-bold leading-none tracking-[0.08em] text-muted uppercase">
                  Name
                </span>
                <input
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value)
                    setNameSaved(false)
                  }}
                  placeholder="Your name"
                  className="w-full max-w-[420px] rounded-[10px] border-[1.5px] border-black/[0.14] bg-white px-4 py-[14px] font-body text-[15px] text-ink outline-none transition-[border-color] duration-150 focus:border-ink"
                />
              </label>
              {nameError && <p className="m-0 font-body text-[13px] text-nb-red">{nameError}</p>}
              {nameSaved && <p className="m-0 font-body text-[13px] font-semibold text-nb-red">Profile updated.</p>}
              <div>
                <button
                  type="submit"
                  disabled={savingName}
                  className="inline-flex min-h-[46px] cursor-pointer items-center justify-center rounded-full border-0 bg-nb-red px-6 font-body text-[14px] font-semibold leading-none text-cream transition-colors hover:bg-ink disabled:cursor-not-allowed disabled:bg-card disabled:text-muted"
                >
                  {savingName ? 'Saving…' : 'SAVE PROFILE'}
                </button>
              </div>
            </form>
          </section>

          <section className={cardClass} aria-labelledby="addresses-heading">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <h2 id="addresses-heading" className="m-0 font-brand text-[22px] leading-none tracking-[-0.02em] text-ink uppercase">
                Saved Addresses
              </h2>
              {!showAddForm && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null)
                    setShowAddForm(true)
                  }}
                  className="inline-flex min-h-[42px] cursor-pointer items-center justify-center rounded-full border-0 bg-nb-red px-5 font-body text-[13px] font-semibold leading-none text-cream transition-colors hover:bg-ink"
                >
                  + ADD ADDRESS
                </button>
              )}
            </div>

            {showAddForm && (
              <div className="mb-6 rounded-[14px] border border-black/[0.08] bg-cream/50 p-5">
                <AddressForm
                  onCancel={() => setShowAddForm(false)}
                  onSubmit={handleCreateAddress}
                />
              </div>
            )}

            {addressError && <p className="m-0 mb-4 font-body text-[13px] text-nb-red">{addressError}</p>}

            {addressesLoading && addresses.length === 0 ? (
              <p className="m-0 font-body text-[14px] text-muted">Loading addresses…</p>
            ) : addresses.length === 0 ? (
              <p className="m-0 font-body text-[14px] text-muted">
                No saved addresses yet. Add one to speed up checkout.
              </p>
            ) : (
              <div className="flex flex-col gap-4">
                {addresses.map((address) => (
                  <div
                    key={address.id}
                    className="rounded-[14px] border border-black/[0.08] bg-cream/40 p-4"
                  >
                    {editingId === address.id ? (
                      <AddressForm
                        initial={address}
                        onCancel={() => setEditingId(null)}
                        onSubmit={(payload) => handleUpdateAddress(address.id, payload)}
                      />
                    ) : (
                      <>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-body text-[14px] font-bold text-ink">{address.label}</span>
                          {address.is_default && (
                            <span className="rounded-full bg-mustard/30 px-2 py-1 font-body text-[10px] font-bold tracking-[0.08em] text-ink uppercase">
                              Default
                            </span>
                          )}
                        </div>
                        <p className="m-0 mt-2 font-body text-[14px] leading-[1.5] text-muted">
                          {address.address_line1}
                          {address.address_line2 ? `, ${address.address_line2}` : ''}
                          {address.landmark ? ` (${address.landmark})` : ''}
                          <br />
                          {address.city}, {address.state} — {address.pincode}
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {!address.is_default && (
                            <button
                              type="button"
                              onClick={() => handleSetDefault(address.id)}
                              disabled={busyId === address.id}
                              className="min-h-[36px] cursor-pointer rounded-full border border-black/20 bg-white px-4 font-body text-[12px] font-semibold text-ink transition-colors hover:border-ink disabled:opacity-50"
                            >
                              SET DEFAULT
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setShowAddForm(false)
                              setEditingId(address.id)
                            }}
                            className="min-h-[36px] cursor-pointer rounded-full border border-black/20 bg-white px-4 font-body text-[12px] font-semibold text-ink transition-colors hover:border-ink"
                          >
                            EDIT
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteAddress(address.id)}
                            disabled={busyId === address.id}
                            className="min-h-[36px] cursor-pointer rounded-full border border-nb-red/30 bg-white px-4 font-body text-[12px] font-semibold text-nb-red transition-colors hover:bg-nb-red hover:text-cream disabled:opacity-50"
                          >
                            DELETE
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <section className={`${cardClass} text-center`} aria-labelledby="qr-heading">
          <h2 id="qr-heading" className="m-0 mb-2 font-brand text-[22px] leading-none tracking-[-0.02em] text-ink uppercase">
            Your QR Code
          </h2>
          <p className="m-0 mb-5 font-body text-[13px] leading-[1.5] text-muted">
            Scan to sign in instantly on another device.
          </p>
          {qrLoading && <p className="m-0 font-body text-[14px] text-muted">Generating QR…</p>}
          {qrError && <p className="m-0 font-body text-[13px] text-nb-red">{qrError}</p>}
          {qrUrl && (
            <img
              src={qrUrl}
              alt="Your Nitebite QR code"
              className="mx-auto block h-auto w-full max-w-[240px] rounded-[14px] border border-black/[0.08] bg-white p-2"
            />
          )}
        </section>
      </div>
    </main>
  )
}
