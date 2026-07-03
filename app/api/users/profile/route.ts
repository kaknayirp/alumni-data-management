// User Profile API Route
// Handles getting and updating user profiles

import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { getDatabase } from '@/lib/mongodb'
import { ObjectId } from 'mongodb'

// GET user profile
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
    const usersCollection = db.collection('users')

    const user = await usersCollection.findOne({ 
      _id: new ObjectId(currentUser.userId) 
    })

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    const { password: _, ...userWithoutPassword } = user
    return NextResponse.json({
      user: {
        ...userWithoutPassword,
        _id: user._id.toString(),
      },
    })

  } catch (error) {
    console.error('Get profile error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// PUT update user profile
export async function PUT(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser()
    
    if (!currentUser) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { 
      name, usn, branch, skills, interests, company, jobRole, experience, linkedinUrl,
      cgpa, internships, projects, backlogs 
    } = body

    const db = await getDatabase()
    const usersCollection = db.collection('users')

    // Find user to check their role
    const existingUser = await usersCollection.findOne({ 
      _id: new ObjectId(currentUser.userId) 
    })

    if (!existingUser) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    // Prepare update based on role
    const updateData: Record<string, unknown> = {
      updatedAt: new Date(),
    }

    if (name) updateData.name = name

    if (existingUser.role === 'student') {
      if (usn !== undefined) updateData.usn = usn
      if (branch !== undefined) updateData.branch = branch
      if (skills !== undefined) updateData.skills = skills
      if (interests !== undefined) updateData.interests = interests
      if (cgpa !== undefined) updateData.cgpa = cgpa === '' ? null : Number(cgpa)
      if (internships !== undefined) updateData.internships = internships === '' ? null : Number(internships)
      if (projects !== undefined) updateData.projects = projects === '' ? null : Number(projects)
      if (backlogs !== undefined) updateData.backlogs = backlogs === '' ? null : Number(backlogs)
    }

    if (existingUser.role === 'alumni') {
      if (company !== undefined) updateData.company = company
      if (jobRole !== undefined) updateData.jobRole = jobRole
      if (experience !== undefined) updateData.experience = experience
      if (skills !== undefined) updateData.skills = skills
      if (linkedinUrl !== undefined) updateData.linkedinUrl = linkedinUrl
    }

    // Update user
    await usersCollection.updateOne(
      { _id: new ObjectId(currentUser.userId) },
      { $set: updateData }
    )

    // Get updated user
    const updatedUser = await usersCollection.findOne({ 
      _id: new ObjectId(currentUser.userId) 
    })

    const { password: _, ...userWithoutPassword } = updatedUser!
    return NextResponse.json({
      message: 'Profile updated successfully',
      user: {
        ...userWithoutPassword,
        _id: updatedUser!._id.toString(),
      },
    })

  } catch (error) {
    console.error('Update profile error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
