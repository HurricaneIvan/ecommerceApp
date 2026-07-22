import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from 'react'
import * as authApi from '../api/auth'
import type { RegisterRequest, User } from '../api/types'

// Real password auth against user-service (/api/auth/*). The issued JWT and the
// current user are cached in localStorage so a refresh keeps you signed in.
// The token is also sent as `Authorization: Bearer` on API calls; the gateway
// forwards it (backend enforcement of the token is a future step).
const TOKEN_KEY = 'ecom.token'
const USER_KEY = 'ecom.user'

interface UserContextValue {
  user: User | null
  userId: string | null
  token: string | null
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<void>
  register: (payload: RegisterRequest) => Promise<void>
  logout: () => void
  /** Update the cached current user after a profile edit. */
  updateCurrentUser: (user: User) => void
}

const UserContext = createContext<UserContextValue | null>(null)

function loadStoredUser(): User | null {
  try {
    const raw = localStorage.getItem(USER_KEY)
    return raw ? (JSON.parse(raw) as User) : null
  } catch {
    return null
  }
}

export function UserProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY))
  const [user, setUser] = useState<User | null>(loadStoredUser)

  const persist = useCallback((t: string, u: User) => {
    localStorage.setItem(TOKEN_KEY, t)
    localStorage.setItem(USER_KEY, JSON.stringify(u))
    setToken(t)
    setUser(u)
  }, [])

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await authApi.login({ email, password })
      persist(res.token, res.user)
    },
    [persist],
  )

  const register = useCallback(
    async (payload: RegisterRequest) => {
      const res = await authApi.register(payload)
      persist(res.token, res.user)
    },
    [persist],
  )

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    setToken(null)
    setUser(null)
  }, [])

  const updateCurrentUser = useCallback((u: User) => {
    localStorage.setItem(USER_KEY, JSON.stringify(u))
    setUser(u)
  }, [])

  const value: UserContextValue = {
    user,
    userId: user?.id ?? null,
    token,
    isAuthenticated: !!token && !!user,
    login,
    register,
    logout,
    updateCurrentUser,
  }

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>
}

export function useUser(): UserContextValue {
  const ctx = useContext(UserContext)
  if (!ctx) throw new Error('useUser must be used within a UserProvider')
  return ctx
}
