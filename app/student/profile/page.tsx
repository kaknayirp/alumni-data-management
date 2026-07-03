// Student Profile Page

'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/auth-context'
import { useToast } from '@/contexts/toast-context'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Loader2, User, Mail, GraduationCap, BookOpen } from 'lucide-react'

export default function StudentProfilePage() {
  const { user, refreshUser } = useAuth()
  const { showToast } = useToast()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    usn: '',
    branch: '',
    skills: '',
    interests: '',
    cgpa: '',
    internships: '',
    projects: '',
    backlogs: '',
  })

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        usn: user.usn || '',
        branch: user.branch || '',
        skills: user.skills?.join(', ') || '',
        interests: user.interests?.join(', ') || '',
        cgpa: user.cgpa !== undefined && user.cgpa !== null ? String(user.cgpa) : '',
        internships: user.internships !== undefined && user.internships !== null ? String(user.internships) : '',
        projects: user.projects !== undefined && user.projects !== null ? String(user.projects) : '',
        backlogs: user.backlogs !== undefined && user.backlogs !== null ? String(user.backlogs) : '',
      })
    }
  }, [user])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const res = await fetch('/api/users/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          usn: formData.usn,
          branch: formData.branch,
          skills: formData.skills.split(',').map(s => s.trim()).filter(Boolean),
          interests: formData.interests.split(',').map(i => i.trim()).filter(Boolean),
          cgpa: formData.cgpa === '' ? '' : Number(formData.cgpa),
          internships: formData.internships === '' ? '' : Number(formData.internships),
          projects: formData.projects === '' ? '' : Number(formData.projects),
          backlogs: formData.backlogs === '' ? '' : Number(formData.backlogs),
        }),
      })

      if (res.ok) {
        showToast('Profile updated successfully!', 'success')
        refreshUser()
      } else {
        const data = await res.json()
        showToast(data.error || 'Failed to update profile', 'error')
      }
    } catch {
      showToast('Failed to update profile', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold">My Profile</h1>
        <p className="text-muted-foreground">Manage your student profile information</p>
      </div>

      {/* Profile Summary Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
              <User className="w-8 h-8 text-primary" />
            </div>
            <div>
              <CardTitle>{user?.name}</CardTitle>
              <CardDescription className="flex items-center gap-1">
                <Mail className="w-4 h-4" />
                {user?.email}
              </CardDescription>
              <Badge variant="secondary" className="mt-2">Student</Badge>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Edit Profile Form */}
      <Card>
        <CardHeader>
          <CardTitle>Edit Profile</CardTitle>
          <CardDescription>Update your information to get better recommendations</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="usn" className="flex items-center gap-1">
                  <GraduationCap className="w-4 h-4" />
                  USN
                </Label>
                <Input
                  id="usn"
                  placeholder="1XX20CS001"
                  value={formData.usn}
                  onChange={(e) => setFormData({ ...formData, usn: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="branch" className="flex items-center gap-1">
                  <BookOpen className="w-4 h-4" />
                  Branch
                </Label>
                <Input
                  id="branch"
                  placeholder="Computer Science"
                  value={formData.branch}
                  onChange={(e) => setFormData({ ...formData, branch: e.target.value })}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="cgpa">CGPA (0 - 10)</Label>
                <Input
                  id="cgpa"
                  type="number"
                  step="0.01"
                  min="0"
                  max="10"
                  placeholder="8.5"
                  value={formData.cgpa}
                  onChange={(e) => setFormData({ ...formData, cgpa: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="internships">Internships Completed</Label>
                <Input
                  id="internships"
                  type="number"
                  min="0"
                  placeholder="1"
                  value={formData.internships}
                  onChange={(e) => setFormData({ ...formData, internships: e.target.value })}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="projects">Projects Built</Label>
                <Input
                  id="projects"
                  type="number"
                  min="0"
                  placeholder="2"
                  value={formData.projects}
                  onChange={(e) => setFormData({ ...formData, projects: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="backlogs">Active Backlogs</Label>
                <Input
                  id="backlogs"
                  type="number"
                  min="0"
                  placeholder="0"
                  value={formData.backlogs}
                  onChange={(e) => setFormData({ ...formData, backlogs: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="skills">Skills (comma separated)</Label>
              <Input
                id="skills"
                placeholder="Python, JavaScript, React, Node.js"
                value={formData.skills}
                onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
              />
              <p className="text-xs text-muted-foreground">
                Add your technical skills for better alumni matching
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="interests">Interests (comma separated)</Label>
              <Input
                id="interests"
                placeholder="Web Development, Machine Learning, Cloud Computing"
                value={formData.interests}
                onChange={(e) => setFormData({ ...formData, interests: e.target.value })}
              />
              <p className="text-xs text-muted-foreground">
                Add your career interests for personalized recommendations
              </p>
            </div>

            <Button type="submit" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                'Save Changes'
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Current Skills & Interests Display */}
      {(user?.skills?.length || user?.interests?.length) && (
        <Card>
          <CardHeader>
            <CardTitle>Your Skills & Interests</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {user?.skills && user.skills.length > 0 && (
              <div>
                <p className="text-sm font-medium mb-2">Skills</p>
                <div className="flex flex-wrap gap-2">
                  {user.skills.map((skill, i) => (
                    <Badge key={i} variant="secondary">{skill}</Badge>
                  ))}
                </div>
              </div>
            )}
            {user?.interests && user.interests.length > 0 && (
              <div>
                <p className="text-sm font-medium mb-2">Interests</p>
                <div className="flex flex-wrap gap-2">
                  {user.interests.map((interest, i) => (
                    <Badge key={i} variant="outline">{interest}</Badge>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
