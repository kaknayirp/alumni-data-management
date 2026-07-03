// Browse Alumni Page

'use client'

import { useState, useEffect } from 'react'
import { AlumniCard } from '@/components/alumni-card'
import { RequestDialog } from '@/components/request-dialog'
import { useToast } from '@/contexts/toast-context'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Search, Loader2 } from 'lucide-react'

interface Alumni {
  _id: string
  name: string
  company?: string
  jobRole?: string
  experience?: number
  skills?: string[]
  linkedinUrl?: string
}

export default function BrowseAlumniPage() {
  const { showToast } = useToast()
  const [alumni, setAlumni] = useState<Alumni[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [requestDialog, setRequestDialog] = useState<{ open: boolean; alumni: Alumni | null }>({
    open: false,
    alumni: null,
  })

  useEffect(() => {
    fetchAlumni()
  }, [])

  const fetchAlumni = async (searchQuery?: string) => {
    setLoading(true)
    try {
      const url = searchQuery 
        ? `/api/alumni?search=${encodeURIComponent(searchQuery)}`
        : '/api/alumni'
      const res = await fetch(url)
      if (res.ok) {
        const data = await res.json()
        setAlumni(data.alumni || [])
      }
    } catch (error) {
      console.error('Error fetching alumni:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    fetchAlumni(search)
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
        <h1 className="text-2xl font-bold">Browse Alumni</h1>
        <p className="text-muted-foreground">Find and connect with alumni for mentorship</p>
      </div>

      {/* Search Bar */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Search Alumni</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search by name, company, skill, or role..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <Button type="submit">Search</Button>
            {search && (
              <Button type="button" variant="outline" onClick={() => { setSearch(''); fetchAlumni(); }}>
                Clear
              </Button>
            )}
          </form>
        </CardContent>
      </Card>

      {/* Alumni List */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : alumni.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {alumni.map((a) => (
            <AlumniCard
              key={a._id}
              alumni={a}
              onSendRequest={() => setRequestDialog({ open: true, alumni: a })}
              onMessage={() => window.location.href = `/student/messages?to=${a._id}`}
            />
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            {search ? 'No alumni found matching your search.' : 'No alumni registered yet.'}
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
