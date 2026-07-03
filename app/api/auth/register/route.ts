// Registration API Route
// Handles user signup for students, alumni, and admin

import { NextRequest, NextResponse } from 'next/server'
import { getDatabase } from '@/lib/mongodb'
import { hashPassword, createToken, setAuthCookie } from '@/lib/auth'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, password, name, role, ...profileData } = body

    // Validate required fields
    if (!email || !password || !name || !role) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Validate role
    if (!['student', 'alumni', 'admin'].includes(role)) {
      return NextResponse.json(
        { error: 'Invalid role' },
        { status: 400 }
      )
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: 'Invalid email format' },
        { status: 400 }
      )
    }

    // Validate password length
    if (password.length < 6) {
      return NextResponse.json(
        { error: 'Password must be at least 6 characters' },
        { status: 400 }
      )
    }

    const db = await getDatabase()
    const usersCollection = db.collection('users')

    // Check if user already exists
    const existingUser = await usersCollection.findOne({ email: email.toLowerCase() })
    if (existingUser) {
      return NextResponse.json(
        { error: 'User with this email already exists' },
        { status: 409 }
      )
    }

    // Hash password
    const hashedPassword = await hashPassword(password)

    // Prepare user document based on role
    const now = new Date()
    const userDocument = {
      email: email.toLowerCase(),
      password: hashedPassword,
      name,
      role,
      ...(role === 'student' && {
        usn: profileData.usn || '',
        branch: profileData.branch || '',
        skills: profileData.skills || [],
        interests: profileData.interests || [],
      }),
      ...(role === 'alumni' && {
        company: profileData.company || '',
        jobRole: profileData.jobRole || '',
        experience: profileData.experience || 0,
        skills: profileData.skills || [],
        linkedinUrl: profileData.linkedinUrl || '',
      }),
      createdAt: now,
      updatedAt: now,
    }

    // Insert user into database
    const result = await usersCollection.insertOne(userDocument)

    // Create JWT token
    const token = await createToken({
      userId: result.insertedId.toString(),
      email: userDocument.email,
      role: userDocument.role,
    })

    // Set auth cookie
    await setAuthCookie(token)

    // Return success response (without password)
    const { password: _, ...userWithoutPassword } = userDocument
    return NextResponse.json({
      message: 'User registered successfully',
      user: {
        _id: result.insertedId.toString(),
        ...userWithoutPassword,
      },
    }, { status: 201 })

  } catch (error) {
    console.error('Registration error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
