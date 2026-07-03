// Student Recommendations Page

'use client'

import { useState, useEffect } from 'react'
import { AlumniCard } from '@/components/alumni-card'
import { RequestDialog } from '@/components/request-dialog'
import { useToast } from '@/contexts/toast-context'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Sparkles, Loader2 } from 'lucide-react'
import Link from 'next/link'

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

export default function RecommendationsPage() {
  const { showToast } = useToast()
  const [recommendations, setRecommendations] = useState<Alumni[]>([])
  const [loading, setLoading] = useState(true)
  const [requestDialog, setRequestDialog] = useState<{ open: boolean; alumni: Alumni | null }>({
    open: false,
    alumni: null,
  })

  useEffect(() => {
    fetchRecommendations()
  }, [])

  const fetchRecommendations = async () => {
    try {
      const res = await fetch('/api/recommendations')
      if (res.ok) {
        const data = await res.json()
        setRecommendations(data.recommendations || [])
      }
    } catch (error) {
      console.error('Error fetching recommendations:', error)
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
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Sparkles className="h-6 w-6 text-accent" />
          Recommended Alumni
        </h1>
        <p className="text-muted-foreground">
          Alumni matched based on your skills and interests using our ML recommendation system
        </p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : recommendations.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {recommendations.map((alumni) => (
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
        <Card>
          <CardHeader>
            <CardTitle>No Recommendations Yet</CardTitle>
            <CardDescription>
              We need more information about you to provide personalized recommendations.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Please update your profile with your skills and interests to get matched with relevant alumni.
            </p>
            <div className="flex gap-2">
              <Button asChild>
                <Link href="/student/profile">Update Profile</Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href="/student/alumni">Browse All Alumni</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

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
