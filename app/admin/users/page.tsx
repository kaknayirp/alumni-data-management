// Admin Users Management Page

'use client'

import { useState, useEffect, useRef } from 'react'
import { useToast } from '@/contexts/toast-context'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Loader2, 
  Search, 
  Trash2, 
  Users, 
  UserPlus, 
  Upload, 
  Download,
  FileSpreadsheet,
  GraduationCap,
  Briefcase 
} from 'lucide-react'

interface User {
  _id: string
  name: string
  email: string
  role: 'student' | 'alumni' | 'admin'
  company?: string
  branch?: string
  createdAt: string
}

export default function AdminUsersPage() {
  const { showToast } = useToast()
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; user: User | null }>({
    open: false,
    user: null,
  })
  const [deleting, setDeleting] = useState(false)
  
  // Add user dialog state
  const [addUserDialog, setAddUserDialog] = useState(false)
  const [addUserRole, setAddUserRole] = useState<'student' | 'alumni'>('student')
  const [addUserLoading, setAddUserLoading] = useState(false)
  const [addUserForm, setAddUserForm] = useState({
    email: '',
    password: '',
    name: '',
    usn: '',
    branch: '',
    skills: '',
    interests: '',
    company: '',
    jobRole: '',
    experience: '',
    linkedinUrl: '',
  })
  
  // CSV upload state
  const [csvDialog, setCsvDialog] = useState(false)
  const [csvLoading, setCsvLoading] = useState(false)
  const [csvFile, setCsvFile] = useState<File | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async (role?: string, searchQuery?: string) => {
    setLoading(true)
    try {
      let url = '/api/admin/users'
      const params = new URLSearchParams()
      if (role && role !== 'all') params.append('role', role)
      if (searchQuery) params.append('search', searchQuery)
      if (params.toString()) url += `?${params.toString()}`

      const res = await fetch(url)
      if (res.ok) {
        const data = await res.json()
        setUsers(data.users || [])
      }
    } catch (error) {
      console.error('Error fetching users:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    fetchUsers(undefined, search)
  }

  const handleDelete = async () => {
    if (!deleteDialog.user) return
    setDeleting(true)

    try {
      const res = await fetch(`/api/admin/users/${deleteDialog.user._id}`, {
        method: 'DELETE',
      })

      if (res.ok) {
        showToast('User deleted successfully', 'success')
        fetchUsers()
      } else {
        const data = await res.json()
        showToast(data.error || 'Failed to delete user', 'error')
      }
    } catch {
      showToast('Failed to delete user', 'error')
    } finally {
      setDeleting(false)
      setDeleteDialog({ open: false, user: null })
    }
  }
  
  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault()
    setAddUserLoading(true)
    
    try {
      const skillsArray = addUserForm.skills.split(',').map(s => s.trim()).filter(Boolean)
      const interestsArray = addUserForm.interests.split(',').map(i => i.trim()).filter(Boolean)
      
      const userData = {
        email: addUserForm.email,
        password: addUserForm.password,
        name: addUserForm.name,
        role: addUserRole,
        ...(addUserRole === 'student' && {
          usn: addUserForm.usn,
          branch: addUserForm.branch,
          skills: skillsArray,
          interests: interestsArray,
        }),
        ...(addUserRole === 'alumni' && {
          company: addUserForm.company,
          jobRole: addUserForm.jobRole,
          experience: parseInt(addUserForm.experience) || 0,
          skills: skillsArray,
          linkedinUrl: addUserForm.linkedinUrl,
        }),
      }
      
      const res = await fetch('/api/admin/users/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData),
      })
      
      const data = await res.json()
      
      if (res.ok) {
        showToast('User created successfully', 'success')
        setAddUserDialog(false)
        resetAddUserForm()
        fetchUsers()
      } else {
        showToast(data.error || 'Failed to create user', 'error')
      }
    } catch {
      showToast('Failed to create user', 'error')
    } finally {
      setAddUserLoading(false)
    }
  }
  
  const resetAddUserForm = () => {
    setAddUserForm({
      email: '',
      password: '',
      name: '',
      usn: '',
      branch: '',
      skills: '',
      interests: '',
      company: '',
      jobRole: '',
      experience: '',
      linkedinUrl: '',
    })
    setAddUserRole('student')
  }
  
  const handleCSVUpload = async () => {
    if (!csvFile) {
      showToast('Please select a CSV file', 'error')
      return
    }
    
    setCsvLoading(true)
    
    try {
      const formData = new FormData()
      formData.append('file', csvFile)
      
      const res = await fetch('/api/admin/users/create', {
        method: 'POST',
        body: formData,
      })
      
      const data = await res.json()
      
      if (res.ok) {
        showToast(data.message || 'Users imported successfully', 'success')
        setCsvDialog(false)
        setCsvFile(null)
        if (fileInputRef.current) fileInputRef.current.value = ''
        fetchUsers()
      } else {
        const errorMessage = data.details 
          ? `${data.error}: ${data.details.slice(0, 3).join(', ')}${data.details.length > 3 ? '...' : ''}`
          : data.error
        showToast(errorMessage || 'Failed to import users', 'error')
      }
    } catch {
      showToast('Failed to import users', 'error')
    } finally {
      setCsvLoading(false)
    }
  }
  
  const downloadCSVTemplate = () => {
    const studentHeaders = 'email,password,name,role,usn,branch,skills,interests'
    const studentExample = 'student@example.com,password123,John Doe,student,1XX20CS001,Computer Science,Python;JavaScript;React,Web Development;Machine Learning'
    
    const alumniHeaders = 'email,password,name,role,company,jobRole,experience,skills,linkedinUrl'
    const alumniExample = 'alumni@example.com,password123,Jane Smith,alumni,Google,Software Engineer,5,Python;System Design;Leadership,https://linkedin.com/in/janesmith'
    
    const csvContent = `# Student Template\n${studentHeaders}\n${studentExample}\n\n# Alumni Template\n${alumniHeaders}\n${alumniExample}\n\n# Notes:\n# - Use semicolon (;) to separate multiple skills or interests within a cell\n# - Role must be either 'student' or 'alumni'\n# - Password must be at least 6 characters\n# - Experience is in years (for alumni only)`
    
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'users_template.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  const students = users.filter(u => u.role === 'student')
  const alumni = users.filter(u => u.role === 'alumni')
  const admins = users.filter(u => u.role === 'admin')

  const UserTable = ({ userList }: { userList: User[] }) => (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Email</TableHead>
          <TableHead>Details</TableHead>
          <TableHead>Joined</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {userList.map((user) => (
          <TableRow key={user._id}>
            <TableCell className="font-medium">{user.name}</TableCell>
            <TableCell>{user.email}</TableCell>
            <TableCell>
              {user.role === 'student' && user.branch && (
                <span className="text-sm text-muted-foreground">{user.branch}</span>
              )}
              {user.role === 'alumni' && user.company && (
                <span className="text-sm text-muted-foreground">{user.company}</span>
              )}
              {user.role === 'admin' && (
                <Badge variant="destructive">Admin</Badge>
              )}
            </TableCell>
            <TableCell>{new Date(user.createdAt).toLocaleDateString()}</TableCell>
            <TableCell className="text-right">
              {user.role !== 'admin' && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-destructive hover:text-destructive"
                  onClick={() => setDeleteDialog({ open: true, user })}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              )}
            </TableCell>
          </TableRow>
        ))}
        {userList.length === 0 && (
          <TableRow>
            <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
              No users found.
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">User Management</h1>
          <p className="text-muted-foreground">Add, view, and manage all registered users</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => setCsvDialog(true)} variant="outline">
            <Upload className="w-4 h-4 mr-2" />
            Import CSV
          </Button>
          <Button onClick={() => setAddUserDialog(true)}>
            <UserPlus className="w-4 h-4 mr-2" />
            Add User
          </Button>
        </div>
      </div>

      {/* Search */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Users className="w-5 h-5" />
            Search Users
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search by name or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <Button type="submit">Search</Button>
            {search && (
              <Button type="button" variant="outline" onClick={() => { setSearch(''); fetchUsers(); }}>
                Clear
              </Button>
            )}
          </form>
        </CardContent>
      </Card>

      {/* Users Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Users</CardTitle>
          <CardDescription>
            Total: {users.length} users ({students.length} students, {alumni.length} alumni, {admins.length} admins)
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : (
            <Tabs defaultValue="all">
              <TabsList>
                <TabsTrigger value="all">All ({users.length})</TabsTrigger>
                <TabsTrigger value="students">Students ({students.length})</TabsTrigger>
                <TabsTrigger value="alumni">Alumni ({alumni.length})</TabsTrigger>
                <TabsTrigger value="admins">Admins ({admins.length})</TabsTrigger>
              </TabsList>

              <TabsContent value="all" className="mt-4">
                <UserTable userList={users} />
              </TabsContent>
              <TabsContent value="students" className="mt-4">
                <UserTable userList={students} />
              </TabsContent>
              <TabsContent value="alumni" className="mt-4">
                <UserTable userList={alumni} />
              </TabsContent>
              <TabsContent value="admins" className="mt-4">
                <UserTable userList={admins} />
              </TabsContent>
            </Tabs>
          )}
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialog.open} onOpenChange={(open) => setDeleteDialog({ ...deleteDialog, open })}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete User</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete <strong>{deleteDialog.user?.name}</strong>? 
              This action cannot be undone. All their messages and requests will also be deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleting}
              className="bg-destructive hover:bg-destructive/90"
            >
              {deleting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                'Delete User'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      
      {/* Add User Dialog */}
      <Dialog open={addUserDialog} onOpenChange={setAddUserDialog}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add New User</DialogTitle>
            <DialogDescription>
              Create a new student or alumni account
            </DialogDescription>
          </DialogHeader>
          
          <Tabs value={addUserRole} onValueChange={(v) => setAddUserRole(v as 'student' | 'alumni')} className="mt-4">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="student" className="gap-2">
                <GraduationCap className="w-4 h-4" />
                Student
              </TabsTrigger>
              <TabsTrigger value="alumni" className="gap-2">
                <Briefcase className="w-4 h-4" />
                Alumni
              </TabsTrigger>
            </TabsList>
          </Tabs>
          
          <form onSubmit={handleAddUser} className="space-y-4 mt-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="add-name">Full Name *</Label>
                <Input
                  id="add-name"
                  placeholder="John Doe"
                  value={addUserForm.name}
                  onChange={(e) => setAddUserForm({ ...addUserForm, name: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="add-email">Email *</Label>
                <Input
                  id="add-email"
                  type="email"
                  placeholder="user@example.com"
                  value={addUserForm.email}
                  onChange={(e) => setAddUserForm({ ...addUserForm, email: e.target.value })}
                  required
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="add-password">Password *</Label>
              <Input
                id="add-password"
                type="text"
                placeholder="Min. 6 characters"
                value={addUserForm.password}
                onChange={(e) => setAddUserForm({ ...addUserForm, password: e.target.value })}
                required
                minLength={6}
              />
              <p className="text-xs text-muted-foreground">Share this password with the user</p>
            </div>
            
            {addUserRole === 'student' ? (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="add-usn">USN</Label>
                    <Input
                      id="add-usn"
                      placeholder="1XX20CS001"
                      value={addUserForm.usn}
                      onChange={(e) => setAddUserForm({ ...addUserForm, usn: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="add-branch">Branch</Label>
                    <Input
                      id="add-branch"
                      placeholder="Computer Science"
                      value={addUserForm.branch}
                      onChange={(e) => setAddUserForm({ ...addUserForm, branch: e.target.value })}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="add-skills">Skills (comma separated)</Label>
                  <Input
                    id="add-skills"
                    placeholder="Python, JavaScript, React"
                    value={addUserForm.skills}
                    onChange={(e) => setAddUserForm({ ...addUserForm, skills: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="add-interests">Interests (comma separated)</Label>
                  <Input
                    id="add-interests"
                    placeholder="Web Development, Machine Learning"
                    value={addUserForm.interests}
                    onChange={(e) => setAddUserForm({ ...addUserForm, interests: e.target.value })}
                  />
                </div>
              </>
            ) : (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="add-company">Company</Label>
                    <Input
                      id="add-company"
                      placeholder="Google"
                      value={addUserForm.company}
                      onChange={(e) => setAddUserForm({ ...addUserForm, company: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="add-jobRole">Job Role</Label>
                    <Input
                      id="add-jobRole"
                      placeholder="Software Engineer"
                      value={addUserForm.jobRole}
                      onChange={(e) => setAddUserForm({ ...addUserForm, jobRole: e.target.value })}
                    />
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="add-experience">Years of Experience</Label>
                    <Input
                      id="add-experience"
                      type="number"
                      placeholder="5"
                      value={addUserForm.experience}
                      onChange={(e) => setAddUserForm({ ...addUserForm, experience: e.target.value })}
                      min={0}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="add-linkedinUrl">LinkedIn URL</Label>
                    <Input
                      id="add-linkedinUrl"
                      placeholder="https://linkedin.com/in/..."
                      value={addUserForm.linkedinUrl}
                      onChange={(e) => setAddUserForm({ ...addUserForm, linkedinUrl: e.target.value })}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="add-skills-alumni">Skills (comma separated)</Label>
                  <Input
                    id="add-skills-alumni"
                    placeholder="Python, System Design, Leadership"
                    value={addUserForm.skills}
                    onChange={(e) => setAddUserForm({ ...addUserForm, skills: e.target.value })}
                  />
                </div>
              </>
            )}
            
            <DialogFooter className="mt-6">
              <Button type="button" variant="outline" onClick={() => { setAddUserDialog(false); resetAddUserForm(); }}>
                Cancel
              </Button>
              <Button type="submit" disabled={addUserLoading}>
                {addUserLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    <UserPlus className="w-4 h-4 mr-2" />
                    Create User
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      
      {/* CSV Upload Dialog */}
      <Dialog open={csvDialog} onOpenChange={setCsvDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileSpreadsheet className="w-5 h-5" />
              Import Users from CSV
            </DialogTitle>
            <DialogDescription>
              Upload a CSV file to bulk import students and alumni
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 mt-4">
            <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv"
                onChange={(e) => setCsvFile(e.target.files?.[0] || null)}
                className="hidden"
                id="csv-upload"
              />
              <label htmlFor="csv-upload" className="cursor-pointer">
                <Upload className="w-10 h-10 mx-auto text-muted-foreground mb-3" />
                <p className="text-sm font-medium">
                  {csvFile ? csvFile.name : 'Click to upload CSV file'}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {csvFile ? `${(csvFile.size / 1024).toFixed(1)} KB` : 'Supports .csv files'}
                </p>
              </label>
            </div>
            
            <Button variant="outline" onClick={downloadCSVTemplate} className="w-full">
              <Download className="w-4 h-4 mr-2" />
              Download CSV Template
            </Button>
            
            <div className="bg-muted/50 rounded-lg p-4 text-sm space-y-2">
              <p className="font-medium">CSV Format Instructions:</p>
              <ul className="text-muted-foreground space-y-1 text-xs">
                <li>- First row must be headers</li>
                <li>- Required fields: email, password, name, role</li>
                <li>- Role must be &apos;student&apos; or &apos;alumni&apos;</li>
                <li>- Use semicolon (;) for multiple skills/interests</li>
                <li>- Password must be at least 6 characters</li>
              </ul>
            </div>
          </div>
          
          <DialogFooter className="mt-6">
            <Button variant="outline" onClick={() => { setCsvDialog(false); setCsvFile(null); }}>
              Cancel
            </Button>
            <Button onClick={handleCSVUpload} disabled={!csvFile || csvLoading}>
              {csvLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Importing...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4 mr-2" />
                  Import Users
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
