import React, { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { authApi, clearTokens, getAccessToken, onUnauthorized, setTokens } from '../lib/api'
import type { ProfileResponse } from '../types/api'

interface AuthContextValue {
  user: ProfileResponse | null
  loading: boolean
  isAdmin: boolean
  loginWithOtp: (phone: string, otp: string) => Promise<ProfileResponse>
  logout: () => void
  refreshUser: () => Promise<ProfileResponse | null>
}

const AuthContext = createContext<AuthContextValue | null>(null)
const ALLOWED_ROLES = new Set(['admin', 'kitchen_staff'])

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<ProfileResponse | null>(null)
  const [loading, setLoading] = useState(true)

  const loadUser = useCallback(async (): Promise<ProfileResponse | null> => {
    if (!getAccessToken()) {
      setUser(null)
      setLoading(false)
      return null
    }
    try {
      const profile = await authApi.me()
      if (!ALLOWED_ROLES.has(profile.role)) {
        clearTokens()
        setUser(null)
        return null
      }
      setUser(profile)
      return profile
    } catch {
      clearTokens()
      setUser(null)
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadUser()
    return onUnauthorized(() => {
      setUser(null)
    })
  }, [loadUser])

  const loginWithOtp = useCallback(async (phone: string, otp: string): Promise<ProfileResponse> => {
    const tokens = await authApi.verifyOtp(phone, otp)
    setTokens(tokens)
    try {
      const profile = await authApi.me()
      if (!ALLOWED_ROLES.has(profile.role)) {
        clearTokens()
        setUser(null)
        throw new Error(`Access denied: role "${profile.role}" cannot access the Operations Portal.`)
      }
      setUser(profile)
      return profile
    } catch (err) {
      clearTokens()
      setUser(null)
      throw err
    }
  }, [])

  const logout = useCallback(() => {
    clearTokens()
    setUser(null)
  }, [])

  const isAdmin = user?.role === 'admin'

  return (
    <AuthContext.Provider value={{ user, loading, isAdmin, loginWithOtp, logout, refreshUser: loadUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
