// Alumni Dashboard Page

'use client'

import { useAuth } from '@/contexts/auth-context'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { FileText, MessageSquare, CheckCircle, XCircle } from 'lucide-react'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

interface Stats {
  pending: number
  accepted: number
  rejected: number
  messages: number
}

interface Request {
  _id: string
  message: string
  status: 'pending' | 'accepted' | 'rejected'
  createdAt: string
  student: {
    _id: string
    name: string
    branch?: string
    skills?: string[]
  } | null
}

export default function AlumniDashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState<Stats>({ pending: 0, accepted: 0, rejected: 0, messages: 0 })
  const [recentRequests, setRecentRequests] = useState<Request[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      // Fetch requests
      const reqRes = await fetch('/api/mentorship')
      if (reqRes.ok) {
        const reqData = await reqRes.json()
        const requests = reqData.requests || []
        setRecentRequests(requests.slice(0, 5))
        setStats(prev => ({
          ...prev,
          pending: requests.filter((r: Request) => r.status === 'pending').length,
          accepted: requests.filter((r: Request) => r.status === 'accepted').length,
          rejected: requests.filter((r: Request) => r.status === 'rejected').length,
        }))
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

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div>
        <h1 className="text-2xl font-bold">Welcome back, {user?.name}!</h1>
        <p className="text-muted-foreground">Manage mentorship requests and connect with students.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Pending Requests</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.pending}</div>
            <p className="text-xs text-muted-foreground">awaiting response</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Accepted</CardTitle>
            <CheckCircle className="h-4 w-4 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.accepted}</div>
            <p className="text-xs text-muted-foreground">mentees connected</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Declined</CardTitle>
            <XCircle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.rejected}</div>
            <p className="text-xs text-muted-foreground">requests declined</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Conversations</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.messages}</div>
            <p className="text-xs text-muted-foreground">active chats</p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Requests */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Recent Requests</CardTitle>
              <CardDescription>Latest mentorship requests from students</CardDescription>
            </div>
            <Button variant="outline" asChild>
              <Link href="/alumni/requests">View All</Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">Loading...</div>
          ) : recentRequests.length > 0 ? (
            <div className="space-y-4">
              {recentRequests.map((request) => (
                <div key={request._id} className="flex items-start justify-between p-4 rounded-lg bg-muted/50">
                  <div className="space-y-1">
                    <p className="font-medium">{request.student?.name || 'Unknown Student'}</p>
                    {request.student?.branch && (
                      <p className="text-sm text-muted-foreground">{request.student.branch}</p>
                    )}
                    <p className="text-sm text-muted-foreground line-clamp-1">{request.message}</p>
                    {request.student?.skills && request.student.skills.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {request.student.skills.slice(0, 3).map((skill, i) => (
                          <Badge key={i} variant="outline" className="text-xs">{skill}</Badge>
                        ))}
                      </div>
                    )}
                  </div>
                  <Badge
                    variant="outline"
                    className={
                      request.status === 'accepted'
                        ? 'bg-accent/10 text-accent border-accent/20'
                        : request.status === 'rejected'
                        ? 'bg-destructive/10 text-destructive border-destructive/20'
                        : ''
                    }
                  >
                    {request.status}
                  </Badge>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              No mentorship requests yet.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
