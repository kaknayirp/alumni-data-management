// Current User API Route
// Returns the currently authenticated user's information

import { NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { getDatabase } from '@/lib/mongodb'
import { ObjectId } from 'mongodb'

// Hardcoded admin credentials - must match login route
const ADMIN_CREDENTIALS = {
  email: 'admin@alumniconnect.com',
  name: 'System Administrator',
  role: 'admin' as const,
  _id: 'admin-001',
}

export async function GET() {
  try {
    const currentUser = await getCurrentUser()
    
    if (!currentUser) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      )
    }

    // Check if this is the hardcoded admin
    if (currentUser.userId === ADMIN_CREDENTIALS._id) {
      return NextResponse.json({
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

    // Find user by ID
    const user = await usersCollection.findOne({ 
      _id: new ObjectId(currentUser.userId) 
    })

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    // Return user without password
    const { password: _, ...userWithoutPassword } = user
    return NextResponse.json({
      user: {
        ...userWithoutPassword,
        _id: user._id.toString(),
      },
    })

  } catch (error) {
    console.error('Get current user error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
