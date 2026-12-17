import React, { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { authApi, clearTokens, getAccessToken, onUnauthorized, setTokens } from '../lib/api'
import type { ProfileResponse, TokenResponse } from '../types/api'

interface AuthContextValue {
  user: ProfileResponse | null
  loading: boolean
  sendOtp: (phone: string) => Promise<void>
  verifyOtp: (phone: string, otp: string) => Promise<ProfileResponse>
  loginWithTokens: (tokens: TokenResponse) => Promise<ProfileResponse>
  logout: () => void
  refreshUser: () => Promise<ProfileResponse | null>
}

const AuthContext = createContext<AuthContextValue | null>(null)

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

  const sendOtp = useCallback(async (phone: string): Promise<void> => {
    await authApi.sendOtp(phone)
  }, [])

  const loginWithTokens = useCallback(
    async (tokens: TokenResponse): Promise<ProfileResponse> => {
      setTokens(tokens)
      try {
        const profile = await authApi.me()
        setUser(profile)
        return profile
      } catch {
        clearTokens()
        setUser(null)
        throw new Error('Failed to load profile after login')
      }
    },
    []
  )

  const verifyOtp = useCallback(
    async (phone: string, otp: string): Promise<ProfileResponse> => {
      const tokens = await authApi.verifyOtp(phone, otp)
      return loginWithTokens(tokens)
    },
    [loginWithTokens]
  )

  const logout = useCallback(() => {
    clearTokens()
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, sendOtp, verifyOtp, loginWithTokens, logout, refreshUser: loadUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
