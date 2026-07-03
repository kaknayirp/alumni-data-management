// Student Requests Page

'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Loader2, Building, Clock } from 'lucide-react'

interface Request {
  _id: string
  message: string
  status: 'pending' | 'accepted' | 'rejected'
  createdAt: string
  alumni: {
    _id: string
    name: string
    company?: string
    jobRole?: string
  } | null
}

export default function StudentRequestsPage() {
  const [requests, setRequests] = useState<Request[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchRequests()
  }, [])

  const fetchRequests = async () => {
    try {
      const res = await fetch('/api/mentorship')
      if (res.ok) {
        const data = await res.json()
        setRequests(data.requests || [])
      }
    } catch (error) {
      console.error('Error fetching requests:', error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'accepted':
        return 'bg-accent/10 text-accent border-accent/20'
      case 'rejected':
        return 'bg-destructive/10 text-destructive border-destructive/20'
      default:
        return 'bg-muted text-muted-foreground'
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">My Requests</h1>
        <p className="text-muted-foreground">Track your mentorship requests</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : requests.length > 0 ? (
        <div className="space-y-4">
          {requests.map((request) => (
            <Card key={request._id}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">{request.alumni?.name || 'Unknown Alumni'}</CardTitle>
                    {request.alumni?.company && (
                      <CardDescription className="flex items-center gap-1 mt-1">
                        <Building className="w-4 h-4" />
                        {request.alumni.company}
                        {request.alumni.jobRole && ` • ${request.alumni.jobRole}`}
                      </CardDescription>
                    )}
                  </div>
                  <Badge variant="outline" className={getStatusColor(request.status)}>
                    {request.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-2">{request.message}</p>
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock className="w-3 h-3" />
                  Sent {new Date(request.createdAt).toLocaleDateString()}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            <p>You haven&apos;t sent any mentorship requests yet.</p>
            <p className="text-sm mt-2">Browse alumni to find potential mentors.</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
