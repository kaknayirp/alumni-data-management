// Student Dashboard Page

'use client'

import { useAuth } from '@/contexts/auth-context'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { AlumniCard } from '@/components/alumni-card'
import { RequestDialog } from '@/components/request-dialog'
import { useToast } from '@/contexts/toast-context'
import { Users, MessageSquare, FileText, Sparkles } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'

interface Alumni {
  _id: string
  name: string
  company?: string
  jobRole?: string
  experience?: number
  skills?: string[]
  linkedinUrl?: string
  score?: number
  matchReason?: string
}

export default function StudentDashboard() {
  const { user } = useAuth()
  const { showToast } = useToast()
  const [recommendations, setRecommendations] = useState<Alumni[]>([])
  const [stats, setStats] = useState({ requests: 0, messages: 0 })
  const [loading, setLoading] = useState(true)
  const [requestDialog, setRequestDialog] = useState<{ open: boolean; alumni: Alumni | null }>({
    open: false,
    alumni: null,
  })

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      // Fetch recommendations
      const recRes = await fetch('/api/recommendations')
      if (recRes.ok) {
        const recData = await recRes.json()
        setRecommendations(recData.recommendations || [])
      }

      // Fetch request count
      const reqRes = await fetch('/api/mentorship')
      if (reqRes.ok) {
        const reqData = await reqRes.json()
        setStats(prev => ({ ...prev, requests: reqData.requests?.length || 0 }))
      }

      // Fetch message count
      const msgRes = await fetch('/api/messages/conversations')
      if (msgRes.ok) {
        const msgData = await msgRes.json()
        setStats(prev => ({ ...prev, messages: msgData.conversations?.length || 0 }))
      }
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSendRequest = async (alumniId: string, message: string) => {
    try {
      const res = await fetch('/api/mentorship', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ alumniId, message }),
      })

      if (res.ok) {
        showToast('Mentorship request sent successfully!', 'success')
        fetchData()
      } else {
        const data = await res.json()
        showToast(data.error || 'Failed to send request', 'error')
      }
    } catch {
      showToast('Failed to send request', 'error')
    }
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div>
        <h1 className="text-2xl font-bold">Welcome back, {user?.name}!</h1>
        <p className="text-muted-foreground">Here&apos;s what&apos;s happening with your mentorship journey.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">My Requests</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.requests}</div>
            <p className="text-xs text-muted-foreground">mentorship requests sent</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Conversations</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.messages}</div>
            <p className="text-xs text-muted-foreground">active conversations</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Quick Actions</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <Button asChild size="sm" className="w-full">
              <Link href="/student/alumni">Browse Alumni</Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Recommended Alumni Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-accent" />
                Recommended for You
              </CardTitle>
              <CardDescription>
                Alumni matched based on your skills and interests
              </CardDescription>
            </div>
            <Button variant="outline" asChild>
              <Link href="/student/recommendations">View All</Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">Loading recommendations...</div>
          ) : recommendations.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {recommendations.slice(0, 3).map((alumni) => (
                <AlumniCard
                  key={alumni._id}
                  alumni={alumni}
                  matchScore={alumni.score}
                  matchReason={alumni.matchReason}
                  onSendRequest={() => setRequestDialog({ open: true, alumni })}
                  onMessage={() => window.location.href = `/student/messages?to=${alumni._id}`}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <p>Complete your profile with skills and interests to get personalized recommendations.</p>
              <Button asChild className="mt-4">
                <Link href="/student/profile">Update Profile</Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Request Dialog */}
      {requestDialog.alumni && (
        <RequestDialog
          open={requestDialog.open}
          onOpenChange={(open) => setRequestDialog({ ...requestDialog, open })}
          alumniName={requestDialog.alumni.name}
          alumniId={requestDialog.alumni._id}
          onSubmit={handleSendRequest}
        />
      )}
    </div>
  )
}
