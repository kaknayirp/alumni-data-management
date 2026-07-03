// Login API Route
// Handles user authentication

import { NextRequest, NextResponse } from 'next/server'
import { getDatabase } from '@/lib/mongodb'
import { verifyPassword, createToken, setAuthCookie } from '@/lib/auth'

// Hardcoded admin credentials - only one admin allowed
const ADMIN_CREDENTIALS = {
  email: 'admin@alumniconnect.com',
  password: 'Admin@123',
  name: 'System Administrator',
  role: 'admin' as const,
  _id: 'admin-001',
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, password } = body

    // Validate required fields
    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      )
    }

    // Check for hardcoded admin login first
    if (email.toLowerCase() === ADMIN_CREDENTIALS.email && password === ADMIN_CREDENTIALS.password) {
      // Create JWT token for admin
      const token = await createToken({
        userId: ADMIN_CREDENTIALS._id,
        email: ADMIN_CREDENTIALS.email,
        role: ADMIN_CREDENTIALS.role,
      })

      // Set auth cookie
      await setAuthCookie(token)

      // Return admin user data
      return NextResponse.json({
        message: 'Login successful',
        user: {
          _id: ADMIN_CREDENTIALS._id,
          email: ADMIN_CREDENTIALS.email,
          name: ADMIN_CREDENTIALS.name,
          role: ADMIN_CREDENTIALS.role,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      })
    }

    const db = await getDatabase()
    const usersCollection = db.collection('users')

    // Find user by email
    const user = await usersCollection.findOne({ email: email.toLowerCase() })
    if (!user) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      )
    }

    // Prevent non-hardcoded admin logins (only the hardcoded admin is allowed)
    if (user.role === 'admin') {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      )
    }

    // Verify password
    const isValidPassword = await verifyPassword(password, user.password)
    if (!isValidPassword) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      )
    }

    // Create JWT token
    const token = await createToken({
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
    })

    // Set auth cookie
    await setAuthCookie(token)

    // Return success response (without password)
    const { password: _, ...userWithoutPassword } = user
    return NextResponse.json({
      message: 'Login successful',
      user: {
        ...userWithoutPassword,
        _id: user._id.toString(),
      },
    })

  } catch (error) {
    console.error('Login error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
