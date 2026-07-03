import { NextResponse } from 'next/server'
import clientPromise from '@/lib/mongodb'
import bcrypt from 'bcryptjs'

// This endpoint creates the initial admin account
// It only works if no admin exists in the database
export async function POST(request: Request) {
  try {
    const { email, password, name } = await request.json()

    if (!email || !password || !name) {
      return NextResponse.json(
        { error: 'Email, password, and name are required' },
        { status: 400 }
      )
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: 'Password must be at least 6 characters' },
        { status: 400 }
      )
    }

    const client = await clientPromise
    const db = client.db('alumni-connect')
    const usersCollection = db.collection('users')

    // Check if any admin already exists
    const existingAdmin = await usersCollection.findOne({ role: 'admin' })
    
    if (existingAdmin) {
      return NextResponse.json(
        { error: 'Admin account already exists. This setup can only be run once.' },
        { status: 403 }
      )
    }

    // Check if email is already taken
    const existingUser = await usersCollection.findOne({ email })
    if (existingUser) {
      return NextResponse.json(
        { error: 'Email already exists' },
        { status: 400 }
      )
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 12)

    // Create admin account
    const result = await usersCollection.insertOne({
      email,
      password: hashedPassword,
      name,
      role: 'admin',
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    return NextResponse.json({
      message: 'Admin account created successfully',
      adminId: result.insertedId,
    })
  } catch (error) {
    console.error('Setup error:', error)
    return NextResponse.json(
      { error: 'Failed to create admin account' },
      { status: 500 }
    )
  }
}

// Check if setup is needed (no admin exists)
export async function GET() {
  try {
    const client = await clientPromise
    const db = client.db('alumni-connect')
    const usersCollection = db.collection('users')

    const existingAdmin = await usersCollection.findOne({ role: 'admin' })
    
    return NextResponse.json({
      setupRequired: !existingAdmin,
      message: existingAdmin 
        ? 'Admin account already exists' 
        : 'No admin account found. Setup required.'
    })
  } catch (error) {
    console.error('Setup check error:', error)
    return NextResponse.json(
      { error: 'Failed to check setup status' },
      { status: 500 }
    )
  }
}
