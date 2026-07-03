// Alumni Dashboard Layout

'use client'

import { useAuth } from '@/contexts/auth-context'
import { DashboardSidebar } from '@/components/dashboard-sidebar'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { Loader2 } from 'lucide-react'

export default function AlumniLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push('/login')
      } else if (user.role !== 'alumni') {
        // Redirect to appropriate dashboard
        if (user.role === 'admin') {
          router.push('/admin')
        } else if (user.role === 'student') {
          router.push('/student/dashboard')
        }
      }
    }
  }, [user, loading, router])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!user || user.role !== 'alumni') {
    return null
  }

  return (
    <div className="flex min-h-screen">
      <DashboardSidebar />
      <main className="flex-1 p-4 lg:p-8 pt-16 lg:pt-8">{children}</main>
    </div>
  )
}
