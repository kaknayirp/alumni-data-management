// Mentorship Requests API Route
// Handles creating and listing mentorship requests

import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { getDatabase } from '@/lib/mongodb'
import { ObjectId } from 'mongodb'

// GET mentorship requests
export async function GET() {
  try {
    const currentUser = await getCurrentUser()
    
    if (!currentUser) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      )
    }

    const db = await getDatabase()
    const requestsCollection = db.collection('mentorshipRequests')
    const usersCollection = db.collection('users')

    let query: Record<string, unknown> = {}

    // Students see their sent requests, alumni see received requests
    if (currentUser.role === 'student') {
      query.studentId = new ObjectId(currentUser.userId)
    } else if (currentUser.role === 'alumni') {
      query.alumniId = new ObjectId(currentUser.userId)
    }

    const requests = await requestsCollection
      .find(query)
      .sort({ createdAt: -1 })
      .toArray()

    // Populate user details
    const populatedRequests = await Promise.all(
      requests.map(async (request) => {
        const student = await usersCollection.findOne(
          { _id: request.studentId },
          { projection: { password: 0 } }
        )
        const alumni = await usersCollection.findOne(
          { _id: request.alumniId },
          { projection: { password: 0 } }
        )

        return {
          ...request,
          _id: request._id.toString(),
          studentId: request.studentId.toString(),
          alumniId: request.alumniId.toString(),
          student: student ? { ...student, _id: student._id.toString() } : null,
          alumni: alumni ? { ...alumni, _id: alumni._id.toString() } : null,
        }
      })
    )

    return NextResponse.json({
      requests: populatedRequests,
    })

  } catch (error) {
    console.error('Get mentorship requests error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// POST create mentorship request
export async function POST(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser()
    
    if (!currentUser) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      )
    }

    // Only students can send mentorship requests
    if (currentUser.role !== 'student') {
      return NextResponse.json(
        { error: 'Only students can send mentorship requests' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const { alumniId, message } = body

    if (!alumniId || !message) {
      return NextResponse.json(
        { error: 'Alumni ID and message are required' },
        { status: 400 }
      )
    }

    const db = await getDatabase()
    const requestsCollection = db.collection('mentorshipRequests')
    const usersCollection = db.collection('users')

    // Verify alumni exists
    const alumni = await usersCollection.findOne({ 
      _id: new ObjectId(alumniId),
      role: 'alumni'
    })

    if (!alumni) {
      return NextResponse.json(
        { error: 'Alumni not found' },
        { status: 404 }
      )
    }

    // Check if request already exists
    const existingRequest = await requestsCollection.findOne({
      studentId: new ObjectId(currentUser.userId),
      alumniId: new ObjectId(alumniId),
      status: { $in: ['pending', 'accepted'] }
    })

    if (existingRequest) {
      return NextResponse.json(
        { error: 'You already have an active request with this alumni' },
        { status: 400 }
      )
    }

    // Create mentorship request
    const now = new Date()
    const newRequest = {
      studentId: new ObjectId(currentUser.userId),
      alumniId: new ObjectId(alumniId),
      message,
      status: 'pending', // pending, accepted, rejected
      createdAt: now,
      updatedAt: now,
    }

    const result = await requestsCollection.insertOne(newRequest)

    return NextResponse.json({
      message: 'Mentorship request sent successfully',
      request: {
        ...newRequest,
        _id: result.insertedId.toString(),
        studentId: newRequest.studentId.toString(),
        alumniId: newRequest.alumniId.toString(),
      },
    }, { status: 201 })

  } catch (error) {
    console.error('Create mentorship request error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
