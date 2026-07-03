// Dashboard Sidebar Component
// Reusable sidebar for student and alumni dashboards

'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAuth } from '@/contexts/auth-context'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  Home,
  Users,
  MessageSquare,
  User,
  LogOut,
  GraduationCap,
  Menu,
  X,
  Sparkles,
  FileText,
  TrendingUp,
} from 'lucide-react'
import { useState } from 'react'

interface NavItem {
  label: string
  href: string
  icon: React.ReactNode
}

export function DashboardSidebar() {
  const { user, logout } = useAuth()
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)

  const isStudent = user?.role === 'student'
  const baseUrl = isStudent ? '/student' : '/alumni'

  const navItems: NavItem[] = isStudent
    ? [
        { label: 'Dashboard', href: `${baseUrl}/dashboard`, icon: <Home className="w-5 h-5" /> },
        { label: 'Browse Alumni', href: `${baseUrl}/alumni`, icon: <Users className="w-5 h-5" /> },
        { label: 'Recommendations', href: `${baseUrl}/recommendations`, icon: <Sparkles className="w-5 h-5" /> },
        { label: 'Placement Predictor', href: `${baseUrl}/placement-prediction`, icon: <TrendingUp className="w-5 h-5" /> },
        { label: 'My Requests', href: `${baseUrl}/requests`, icon: <FileText className="w-5 h-5" /> },
        { label: 'Messages', href: `${baseUrl}/messages`, icon: <MessageSquare className="w-5 h-5" /> },
        { label: 'Profile', href: `${baseUrl}/profile`, icon: <User className="w-5 h-5" /> },
      ]
    : [
        { label: 'Dashboard', href: `${baseUrl}/dashboard`, icon: <Home className="w-5 h-5" /> },
        { label: 'Requests', href: `${baseUrl}/requests`, icon: <FileText className="w-5 h-5" /> },
        { label: 'Messages', href: `${baseUrl}/messages`, icon: <MessageSquare className="w-5 h-5" /> },
        { label: 'Profile', href: `${baseUrl}/profile`, icon: <User className="w-5 h-5" /> },
      ]

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="p-4 border-b border-sidebar-border">
        <Link href="/" className="flex items-center gap-2">
          <GraduationCap className="w-8 h-8 text-sidebar-primary" />
          <span className="font-semibold text-lg">Alumni Connect</span>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMobileOpen(false)}
            className={cn(
              'flex items-center gap-3 px-3 py-2 rounded-lg transition-colors',
              pathname === item.href
                ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                : 'text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground'
            )}
          >
            {item.icon}
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>

      {/* User Info & Logout */}
      <div className="p-4 border-t border-sidebar-border">
        <div className="mb-3 px-3">
          <p className="font-medium truncate">{user?.name}</p>
          <p className="text-sm text-sidebar-foreground/60 truncate">{user?.email}</p>
          <span className="inline-block mt-1 text-xs px-2 py-0.5 rounded-full bg-sidebar-primary/10 text-sidebar-primary capitalize">
            {user?.role}
          </span>
        </div>
        <Button
          variant="ghost"
          className="w-full justify-start text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent/50"
          onClick={logout}
        >
          <LogOut className="w-5 h-5 mr-3" />
          Logout
        </Button>
      </div>
    </div>
  )

  return (
    <>
      {/* Mobile Toggle */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <Button
          variant="outline"
          size="icon"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="bg-background"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </Button>
      </div>

      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-40"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 bg-sidebar text-sidebar-foreground border-r border-sidebar-border h-screen sticky top-0">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar */}
      <aside
        className={cn(
          'lg:hidden fixed left-0 top-0 h-screen w-64 bg-sidebar text-sidebar-foreground border-r border-sidebar-border z-50 transform transition-transform duration-200',
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <SidebarContent />
      </aside>
    </>
  )
}
