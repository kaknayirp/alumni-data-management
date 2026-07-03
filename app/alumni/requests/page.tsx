// Alumni Requests Page

'use client'

import { useState, useEffect } from 'react'
import { useToast } from '@/contexts/toast-context'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Loader2, GraduationCap, Clock, Check, X } from 'lucide-react'

interface Request {
  _id: string
  message: string
  status: 'pending' | 'accepted' | 'rejected'
  createdAt: string
  student: {
    _id: string
    name: string
    email: string
    branch?: string
    usn?: string
    skills?: string[]
    interests?: string[]
  } | null
}

export default function AlumniRequestsPage() {
  const { showToast } = useToast()
  const [requests, setRequests] = useState<Request[]>([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState<string | null>(null)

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

  const handleAction = async (requestId: string, action: 'accepted' | 'rejected') => {
    setActionLoading(requestId)
    try {
      const res = await fetch(`/api/mentorship/${requestId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: action }),
      })

      if (res.ok) {
        showToast(`Request ${action}!`, 'success')
        fetchRequests()
      } else {
        const data = await res.json()
        showToast(data.error || 'Failed to update request', 'error')
      }
    } catch {
      showToast('Failed to update request', 'error')
    } finally {
      setActionLoading(null)
    }
  }

  const pendingRequests = requests.filter(r => r.status === 'pending')
  const acceptedRequests = requests.filter(r => r.status === 'accepted')
  const rejectedRequests = requests.filter(r => r.status === 'rejected')

  const RequestCard = ({ request, showActions }: { request: Request; showActions?: boolean }) => (
    <Card key={request._id}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-lg">{request.student?.name || 'Unknown Student'}</CardTitle>
            <CardDescription className="flex items-center gap-2 mt-1">
              {request.student?.branch && (
                <>
                  <GraduationCap className="w-4 h-4" />
                  {request.student.branch}
                </>
              )}
              {request.student?.usn && (
                <span className="text-xs">({request.student.usn})</span>
              )}
            </CardDescription>
          </div>
          {!showActions && (
            <Badge
              variant="outline"
              className={
                request.status === 'accepted'
                  ? 'bg-accent/10 text-accent border-accent/20'
                  : 'bg-destructive/10 text-destructive border-destructive/20'
              }
            >
              {request.status}
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div>
            <p className="text-sm font-medium mb-1">Message:</p>
            <p className="text-sm text-muted-foreground">{request.message}</p>
          </div>

          {request.student?.skills && request.student.skills.length > 0 && (
            <div>
              <p className="text-sm font-medium mb-1">Skills:</p>
              <div className="flex flex-wrap gap-1">
                {request.student.skills.map((skill, i) => (
                  <Badge key={i} variant="secondary" className="text-xs">{skill}</Badge>
                ))}
              </div>
            </div>
          )}

          {request.student?.interests && request.student.interests.length > 0 && (
            <div>
              <p className="text-sm font-medium mb-1">Interests:</p>
              <div className="flex flex-wrap gap-1">
                {request.student.interests.map((interest, i) => (
                  <Badge key={i} variant="outline" className="text-xs">{interest}</Badge>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Clock className="w-3 h-3" />
            Received {new Date(request.createdAt).toLocaleDateString()}
          </div>

          {showActions && (
            <div className="flex gap-2 pt-2">
              <Button
                size="sm"
                onClick={() => handleAction(request._id, 'accepted')}
                disabled={actionLoading === request._id}
              >
                {actionLoading === request._id ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <Check className="w-4 h-4 mr-1" />
                    Accept
                  </>
                )}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleAction(request._id, 'rejected')}
                disabled={actionLoading === request._id}
              >
                <X className="w-4 h-4 mr-1" />
                Decline
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => window.location.href = `/alumni/messages?to=${request.student?._id}`}
              >
                Message
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Mentorship Requests</h1>
        <p className="text-muted-foreground">Review and respond to student requests</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : (
        <Tabs defaultValue="pending">
          <TabsList>
            <TabsTrigger value="pending">
              Pending ({pendingRequests.length})
            </TabsTrigger>
            <TabsTrigger value="accepted">
              Accepted ({acceptedRequests.length})
            </TabsTrigger>
            <TabsTrigger value="rejected">
              Declined ({rejectedRequests.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="pending" className="space-y-4 mt-4">
            {pendingRequests.length > 0 ? (
              pendingRequests.map(request => (
                <RequestCard key={request._id} request={request} showActions />
              ))
            ) : (
              <Card>
                <CardContent className="py-8 text-center text-muted-foreground">
                  No pending requests.
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="accepted" className="space-y-4 mt-4">
            {acceptedRequests.length > 0 ? (
              acceptedRequests.map(request => (
                <RequestCard key={request._id} request={request} />
              ))
            ) : (
              <Card>
                <CardContent className="py-8 text-center text-muted-foreground">
                  No accepted requests yet.
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="rejected" className="space-y-4 mt-4">
            {rejectedRequests.length > 0 ? (
              rejectedRequests.map(request => (
                <RequestCard key={request._id} request={request} />
              ))
            ) : (
              <Card>
                <CardContent className="py-8 text-center text-muted-foreground">
                  No declined requests.
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      )}
    </div>
  )
}
