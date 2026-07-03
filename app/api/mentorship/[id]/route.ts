// Mentorship Request Actions API Route
// Handles accepting/rejecting mentorship requests

import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { getDatabase } from '@/lib/mongodb'
import { ObjectId } from 'mongodb'

export async function PATCH(
  request: NextRequest,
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

    // Only alumni can respond to requests
    if (currentUser.role !== 'alumni') {
      return NextResponse.json(
        { error: 'Only alumni can respond to mentorship requests' },
        { status: 403 }
      )
    }

    const { id } = await params
    const body = await request.json()
    const { status } = body

    if (!status || !['accepted', 'rejected'].includes(status)) {
      return NextResponse.json(
        { error: 'Valid status (accepted or rejected) is required' },
        { status: 400 }
      )
    }

    const db = await getDatabase()
    const requestsCollection = db.collection('mentorshipRequests')

    // Find and verify the request
    const existingRequest = await requestsCollection.findOne({
      _id: new ObjectId(id),
      alumniId: new ObjectId(currentUser.userId),
    })

    if (!existingRequest) {
      return NextResponse.json(
        { error: 'Mentorship request not found' },
        { status: 404 }
      )
    }

    if (existingRequest.status !== 'pending') {
      return NextResponse.json(
        { error: 'This request has already been responded to' },
        { status: 400 }
      )
    }

    // Update request status
    await requestsCollection.updateOne(
      { _id: new ObjectId(id) },
      { 
        $set: { 
          status,
          updatedAt: new Date(),
        } 
      }
    )

    return NextResponse.json({
      message: `Mentorship request ${status}`,
    })

  } catch (error) {
    console.error('Update mentorship request error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
