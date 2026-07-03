// Alumni Card Component
// Displays alumni information in a card format

'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Building, Briefcase, Clock, ExternalLink, MessageSquare } from 'lucide-react'

interface AlumniCardProps {
  alumni: {
    _id: string
    name: string
    company?: string
    jobRole?: string
    experience?: number
    skills?: string[]
    linkedinUrl?: string
    email?: string
  }
  onSendRequest?: (alumniId: string) => void
  onMessage?: (alumniId: string) => void
  showActions?: boolean
  matchScore?: number
  matchReason?: string
}

export function AlumniCard({
  alumni,
  onSendRequest,
  onMessage,
  showActions = true,
  matchScore,
  matchReason,
}: AlumniCardProps) {
  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-lg">{alumni.name}</CardTitle>
            {alumni.company && (
              <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                <Building className="w-4 h-4" />
                <span>{alumni.company}</span>
              </div>
            )}
          </div>
          {matchScore !== undefined && (
            <Badge variant="secondary" className="shrink-0">
              {matchScore}% match
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col">
        <div className="space-y-3 flex-1">
          {alumni.jobRole && (
            <div className="flex items-center gap-2 text-sm">
              <Briefcase className="w-4 h-4 text-muted-foreground" />
              <span>{alumni.jobRole}</span>
            </div>
          )}
          {alumni.experience !== undefined && alumni.experience > 0 && (
            <div className="flex items-center gap-2 text-sm">
              <Clock className="w-4 h-4 text-muted-foreground" />
              <span>{alumni.experience} years experience</span>
            </div>
          )}
          {alumni.skills && alumni.skills.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {alumni.skills.slice(0, 4).map((skill, index) => (
                <Badge key={index} variant="outline" className="text-xs">
                  {skill}
                </Badge>
              ))}
              {alumni.skills.length > 4 && (
                <Badge variant="outline" className="text-xs">
                  +{alumni.skills.length - 4}
                </Badge>
              )}
            </div>
          )}
          {matchReason && (
            <p className="text-xs text-accent italic mt-2">{matchReason}</p>
          )}
        </div>

        {showActions && (
          <div className="flex gap-2 mt-4 pt-4 border-t">
            {onSendRequest && (
              <Button
                variant="default"
                size="sm"
                className="flex-1"
                onClick={() => onSendRequest(alumni._id)}
              >
                Request Mentorship
              </Button>
            )}
            {onMessage && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => onMessage(alumni._id)}
              >
                <MessageSquare className="w-4 h-4" />
              </Button>
            )}
            {alumni.linkedinUrl && (
              <Button
                variant="outline"
                size="sm"
                asChild
              >
                <a href={alumni.linkedinUrl} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="w-4 h-4" />
                </a>
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
