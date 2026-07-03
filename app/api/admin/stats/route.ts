// Admin Stats API Route
// Returns statistics for the admin dashboard

import { NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { getDatabase } from '@/lib/mongodb'

export async function GET() {
  try {
    const currentUser = await getCurrentUser()
    
    if (!currentUser) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      )
    }

    // Only admin can access stats
    if (currentUser.role !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 403 }
      )
    }

    const db = await getDatabase()
    const usersCollection = db.collection('users')
    const requestsCollection = db.collection('mentorshipRequests')
    const messagesCollection = db.collection('messages')

    // Get counts
    const totalStudents = await usersCollection.countDocuments({ role: 'student' })
    const totalAlumni = await usersCollection.countDocuments({ role: 'alumni' })
    const totalUsers = await usersCollection.countDocuments({})
    const totalRequests = await requestsCollection.countDocuments({})
    const pendingRequests = await requestsCollection.countDocuments({ status: 'pending' })
    const acceptedRequests = await requestsCollection.countDocuments({ status: 'accepted' })
    const totalMessages = await messagesCollection.countDocuments({})

    // Get recent users
    const recentUsers = await usersCollection
      .find({})
      .project({ password: 0 })
      .sort({ createdAt: -1 })
      .limit(5)
      .toArray()

    return NextResponse.json({
      stats: {
        totalStudents,
        totalAlumni,
        totalUsers,
        totalRequests,
        pendingRequests,
        acceptedRequests,
        totalMessages,
      },
      recentUsers: recentUsers.map(user => ({
        ...user,
        _id: user._id.toString(),
      })),
    })

  } catch (error) {
    console.error('Get admin stats error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
