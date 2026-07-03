// Recommendations API Route
// Returns recommended alumni for students based on skills/interests matching

import { NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { getDatabase } from '@/lib/mongodb'
import { ObjectId } from 'mongodb'
import { getRecommendedAlumni } from '@/lib/recommendations'

export async function GET() {
  try {
    const currentUser = await getCurrentUser()
    
    if (!currentUser) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      )
    }

    // Only students can get recommendations
    if (currentUser.role !== 'student') {
      return NextResponse.json(
        { error: 'Only students can view recommendations' },
        { status: 403 }
      )
    }

    const db = await getDatabase()
    const usersCollection = db.collection('users')

    // Get student profile
    const student = await usersCollection.findOne({ 
      _id: new ObjectId(currentUser.userId) 
    })

    if (!student) {
      return NextResponse.json(
        { error: 'Student not found' },
        { status: 404 }
      )
    }

    // Get all alumni
    const alumniList = await usersCollection
      .find({ role: 'alumni' })
      .project({ password: 0 })
      .toArray()

    // Format alumni for recommendation system
    const formattedAlumni = alumniList.map(alumni => ({
      _id: alumni._id.toString(),
      name: alumni.name,
      company: alumni.company || '',
      jobRole: alumni.jobRole || '',
      skills: alumni.skills || [],
      experience: alumni.experience || 0,
      linkedinUrl: alumni.linkedinUrl,
    }))

    // Get recommendations using ML system
    const recommendations = getRecommendedAlumni(
      {
        skills: student.skills || [],
        interests: student.interests || [],
      },
      formattedAlumni,
      5 // Top 5 recommendations
    )

    return NextResponse.json({
      recommendations,
    })

  } catch (error) {
    console.error('Get recommendations error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
