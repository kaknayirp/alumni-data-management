// Auth Context Provider
// Manages authentication state across the application

'use client'

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react'
import { useRouter } from 'next/navigation'

// User type definition
interface User {
  _id: string
  email: string
  name: string
  role: 'student' | 'alumni' | 'admin'
  usn?: string
  branch?: string
  skills?: string[]
  interests?: string[]
  company?: string
  jobRole?: string
  experience?: number
  linkedinUrl?: string
  createdAt: string
  updatedAt: string
}

// Auth context type
interface AuthContextType {
  user: User | null
  loading: boolean
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>
  register: (data: RegisterData) => Promise<{ success: boolean; error?: string }>
  logout: () => Promise<void>
  refreshUser: () => Promise<void>
}

// Registration data type
interface RegisterData {
  email: string
  password: string
  name: string
  role: 'student' | 'alumni'
  usn?: string
  branch?: string
  skills?: string[]
  interests?: string[]
  company?: string
  jobRole?: string
  experience?: number
  linkedinUrl?: string
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  // Fetch current user
  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/me')
      if (res.ok) {
        const data = await res.json()
        setUser(data.user)
      } else {
        setUser(null)
      }
    } catch {
      setUser(null)
    } finally {
      setLoading(false)
    }
  }, [])

  // Initial auth check
  useEffect(() => {
    refreshUser()
  }, [refreshUser])

  // Login function
  const login = async (email: string, password: string) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })

      const data = await res.json()

      if (res.ok) {
        setUser(data.user)
        // Redirect based on role
        if (data.user.role === 'admin') {
          router.push('/admin')
        } else if (data.user.role === 'alumni') {
          router.push('/alumni/dashboard')
        } else {
          router.push('/student/dashboard')
        }
        return { success: true }
      } else {
        return { success: false, error: data.error }
      }
    } catch {
      return { success: false, error: 'An error occurred. Please try again.' }
    }
  }

  // Register function
  const register = async (data: RegisterData) => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      const responseData = await res.json()

      if (res.ok) {
        setUser(responseData.user)
        // Redirect based on role
        if (responseData.user.role === 'alumni') {
          router.push('/alumni/dashboard')
        } else {
          router.push('/student/dashboard')
        }
        return { success: true }
      } else {
        return { success: false, error: responseData.error }
      }
    } catch {
      return { success: false, error: 'An error occurred. Please try again.' }
    }
  }

  // Logout function
  const logout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
      setUser(null)
      router.push('/login')
    } catch {
      // Still log out client-side even if request fails
      setUser(null)
      router.push('/login')
    }
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  )
}

// Custom hook to use auth context
export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
