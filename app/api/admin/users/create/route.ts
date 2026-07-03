// Admin Create User API Route
// Handles adding single user or bulk CSV import

import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { getDatabase } from '@/lib/mongodb'
import { hashPassword } from '@/lib/auth'

interface UserData {
  email: string
  password: string
  name: string
  role: 'student' | 'alumni'
  usn?: string
  branch?: string
  skills?: string[]
  interests?: string[]
  company?: string
  jobRole?: string
  experience?: number
  linkedinUrl?: string
}

function validateUserData(user: UserData, index?: number): string | null {
  const prefix = index !== undefined ? `Row ${index + 1}: ` : ''
  
  if (!user.email || !user.password || !user.name || !user.role) {
    return `${prefix}Missing required fields (email, password, name, role)`
  }
  
  if (!['student', 'alumni'].includes(user.role)) {
    return `${prefix}Invalid role. Must be 'student' or 'alumni'`
  }
  
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(user.email)) {
    return `${prefix}Invalid email format`
  }
  
  if (user.password.length < 6) {
    return `${prefix}Password must be at least 6 characters`
  }
  
  return null
}

function parseCSVLine(line: string): string[] {
  const result: string[] = []
  let current = ''
  let inQuotes = false
  
  for (let i = 0; i < line.length; i++) {
    const char = line[i]
    
    if (char === '"') {
      inQuotes = !inQuotes
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim())
      current = ''
    } else {
      current += char
    }
  }
  result.push(current.trim())
  
  return result
}

function parseCSV(csvContent: string): UserData[] {
  const lines = csvContent.split('\n').filter(line => line.trim())
  if (lines.length < 2) {
    throw new Error('CSV must have a header row and at least one data row')
  }
  
  const headers = parseCSVLine(lines[0]).map(h => h.toLowerCase().trim())
  const users: UserData[] = []
  
  for (let i = 1; i < lines.length; i++) {
    const values = parseCSVLine(lines[i])
    const user: Record<string, string | string[] | number> = {}
    
    headers.forEach((header, index) => {
      const value = values[index] || ''
      
      // Handle array fields (comma-separated within the cell)
      if (['skills', 'interests'].includes(header)) {
        user[header] = value ? value.split(';').map(s => s.trim()).filter(Boolean) : []
      } else if (header === 'experience') {
        user[header] = parseInt(value) || 0
      } else {
        user[header] = value
      }
    })
    
    users.push(user as unknown as UserData)
  }
  
  return users
}

// POST: Create single user
export async function POST(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser()
    
    if (!currentUser) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      )
    }
    
    if (currentUser.role !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized. Only admins can create users.' },
        { status: 403 }
      )
    }
    
    const contentType = request.headers.get('content-type') || ''
    const db = await getDatabase()
    const usersCollection = db.collection('users')
    
    // Handle CSV bulk import
    if (contentType.includes('text/csv') || contentType.includes('multipart/form-data')) {
      const formData = await request.formData()
      const file = formData.get('file') as File
      
      if (!file) {
        return NextResponse.json(
          { error: 'No CSV file provided' },
          { status: 400 }
        )
      }
      
      const csvContent = await file.text()
      let users: UserData[]
      
      try {
        users = parseCSV(csvContent)
      } catch (error) {
        return NextResponse.json(
          { error: error instanceof Error ? error.message : 'Failed to parse CSV' },
          { status: 400 }
        )
      }
      
      // Validate all users first
      const errors: string[] = []
      for (let i = 0; i < users.length; i++) {
        const validationError = validateUserData(users[i], i)
        if (validationError) {
          errors.push(validationError)
        }
      }
      
      if (errors.length > 0) {
        return NextResponse.json(
          { error: 'Validation errors', details: errors },
          { status: 400 }
        )
      }
      
      // Check for duplicate emails in CSV
      const emails = users.map(u => u.email.toLowerCase())
      const duplicateEmails = emails.filter((email, index) => emails.indexOf(email) !== index)
      if (duplicateEmails.length > 0) {
        return NextResponse.json(
          { error: `Duplicate emails in CSV: ${[...new Set(duplicateEmails)].join(', ')}` },
          { status: 400 }
        )
      }
      
      // Check for existing users
      const existingUsers = await usersCollection.find({
        email: { $in: emails }
      }).toArray()
      
      if (existingUsers.length > 0) {
        const existingEmails = existingUsers.map(u => u.email)
        return NextResponse.json(
          { error: `Users already exist: ${existingEmails.join(', ')}` },
          { status: 409 }
        )
      }
      
      // Create all users
      const now = new Date()
      const userDocuments = await Promise.all(users.map(async (user) => {
        const hashedPassword = await hashPassword(user.password)
        
        return {
          email: user.email.toLowerCase(),
          password: hashedPassword,
          name: user.name,
          role: user.role,
          ...(user.role === 'student' && {
            usn: user.usn || '',
            branch: user.branch || '',
            skills: user.skills || [],
            interests: user.interests || [],
          }),
          ...(user.role === 'alumni' && {
            company: user.company || '',
            jobRole: user.jobRole || '',
            experience: user.experience || 0,
            skills: user.skills || [],
            linkedinUrl: user.linkedinUrl || '',
          }),
          createdAt: now,
          updatedAt: now,
        }
      }))
      
      const result = await usersCollection.insertMany(userDocuments)
      
      return NextResponse.json({
        message: `Successfully created ${result.insertedCount} users`,
        count: result.insertedCount,
      }, { status: 201 })
    }
    
    // Handle single user creation (JSON)
    const body = await request.json()
    const validationError = validateUserData(body)
    
    if (validationError) {
      return NextResponse.json(
        { error: validationError },
        { status: 400 }
      )
    }
    
    // Check if user already exists
    const existingUser = await usersCollection.findOne({ 
      email: body.email.toLowerCase() 
    })
    
    if (existingUser) {
      return NextResponse.json(
        { error: 'User with this email already exists' },
        { status: 409 }
      )
    }
    
    const hashedPassword = await hashPassword(body.password)
    const now = new Date()
    
    const userDocument = {
      email: body.email.toLowerCase(),
      password: hashedPassword,
      name: body.name,
      role: body.role,
      ...(body.role === 'student' && {
        usn: body.usn || '',
        branch: body.branch || '',
        skills: body.skills || [],
        interests: body.interests || [],
      }),
      ...(body.role === 'alumni' && {
        company: body.company || '',
        jobRole: body.jobRole || '',
        experience: body.experience || 0,
        skills: body.skills || [],
        linkedinUrl: body.linkedinUrl || '',
      }),
      createdAt: now,
      updatedAt: now,
    }
    
    const result = await usersCollection.insertOne(userDocument)
    
    const { password: _, ...userWithoutPassword } = userDocument
    return NextResponse.json({
      message: 'User created successfully',
      user: {
        _id: result.insertedId.toString(),
        ...userWithoutPassword,
      },
    }, { status: 201 })
    
  } catch (error) {
    console.error('Create user error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
