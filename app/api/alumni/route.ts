// Alumni Listing API Route
// Returns list of alumni with search and filter options

import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { getDatabase } from '@/lib/mongodb'

export async function GET(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser()
    
    if (!currentUser) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const search = searchParams.get('search') || ''
    const company = searchParams.get('company') || ''
    const skill = searchParams.get('skill') || ''

    const db = await getDatabase()
    const usersCollection = db.collection('users')

    // Build query for alumni
    const query: Record<string, unknown> = { role: 'alumni' }

    // Add search filters
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { company: { $regex: search, $options: 'i' } },
        { jobRole: { $regex: search, $options: 'i' } },
        { skills: { $regex: search, $options: 'i' } },
      ]
    }

    if (company) {
      query.company = { $regex: company, $options: 'i' }
    }

    if (skill) {
      query.skills = { $regex: skill, $options: 'i' }
    }

    // Get alumni list
    const alumni = await usersCollection
      .find(query)
      .project({ password: 0 }) // Exclude password
      .sort({ createdAt: -1 })
      .toArray()

    // Convert ObjectIds to strings
    const formattedAlumni = alumni.map(user => ({
      ...user,
      _id: user._id.toString(),
    }))

    return NextResponse.json({
      alumni: formattedAlumni,
      total: formattedAlumni.length,
    })

  } catch (error) {
    console.error('Get alumni error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
