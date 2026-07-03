// Admin Delete User API Route
// Handles deleting specific users

import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { getDatabase } from '@/lib/mongodb'
import { ObjectId } from 'mongodb'

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const currentUser = await getCurrentUser()
    
    if (!currentUser) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      )
    }

    // Only admin can delete users
    if (currentUser.role !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 403 }
      )
    }

    const { id } = await params

    // Prevent deleting self
    if (id === currentUser.userId) {
      return NextResponse.json(
        { error: 'Cannot delete your own account' },
        { status: 400 }
      )
    }

    const db = await getDatabase()
    const usersCollection = db.collection('users')
    const requestsCollection = db.collection('mentorshipRequests')
    const messagesCollection = db.collection('messages')

    // Check if user exists
    const user = await usersCollection.findOne({ _id: new ObjectId(id) })
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    // Delete user's mentorship requests
    await requestsCollection.deleteMany({
      $or: [
        { studentId: new ObjectId(id) },
        { alumniId: new ObjectId(id) },
      ]
    })

    // Delete user's messages
    await messagesCollection.deleteMany({
      $or: [
        { senderId: new ObjectId(id) },
        { recipientId: new ObjectId(id) },
      ]
    })

    // Delete the user
    await usersCollection.deleteOne({ _id: new ObjectId(id) })

    return NextResponse.json({
      message: 'User deleted successfully',
    })

  } catch (error) {
    console.error('Delete user error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
