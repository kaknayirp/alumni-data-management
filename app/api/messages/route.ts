// Messages API Route
// Handles sending and retrieving messages between students and alumni

import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { getDatabase } from '@/lib/mongodb'
import { ObjectId } from 'mongodb'

// GET messages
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
    const recipientId = searchParams.get('recipientId')

    const db = await getDatabase()
    const messagesCollection = db.collection('messages')
    const usersCollection = db.collection('users')

    let query: Record<string, unknown>

    if (recipientId) {
      // Get conversation between current user and specific recipient
      query = {
        $or: [
          { senderId: new ObjectId(currentUser.userId), recipientId: new ObjectId(recipientId) },
          { senderId: new ObjectId(recipientId), recipientId: new ObjectId(currentUser.userId) },
        ]
      }
    } else {
      // Get all messages involving current user
      query = {
        $or: [
          { senderId: new ObjectId(currentUser.userId) },
          { recipientId: new ObjectId(currentUser.userId) },
        ]
      }
    }

    const messages = await messagesCollection
      .find(query)
      .sort({ createdAt: 1 })
      .toArray()

    // Populate sender and recipient details
    const populatedMessages = await Promise.all(
      messages.map(async (message) => {
        const sender = await usersCollection.findOne(
          { _id: message.senderId },
          { projection: { name: 1, email: 1, role: 1 } }
        )
        const recipient = await usersCollection.findOne(
          { _id: message.recipientId },
          { projection: { name: 1, email: 1, role: 1 } }
        )

        return {
          ...message,
          _id: message._id.toString(),
          senderId: message.senderId.toString(),
          recipientId: message.recipientId.toString(),
          sender: sender ? { ...sender, _id: sender._id.toString() } : null,
          recipient: recipient ? { ...recipient, _id: recipient._id.toString() } : null,
        }
      })
    )

    return NextResponse.json({
      messages: populatedMessages,
    })

  } catch (error) {
    console.error('Get messages error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// POST send message
export async function POST(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser()
    
    if (!currentUser) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { recipientId, content } = body

    if (!recipientId || !content) {
      return NextResponse.json(
        { error: 'Recipient ID and content are required' },
        { status: 400 }
      )
    }

    const db = await getDatabase()
    const messagesCollection = db.collection('messages')
    const usersCollection = db.collection('users')

    // Verify recipient exists
    const recipient = await usersCollection.findOne({ 
      _id: new ObjectId(recipientId) 
    })

    if (!recipient) {
      return NextResponse.json(
        { error: 'Recipient not found' },
        { status: 404 }
      )
    }

    // Create message
    const now = new Date()
    const newMessage = {
      senderId: new ObjectId(currentUser.userId),
      recipientId: new ObjectId(recipientId),
      content,
      read: false,
      createdAt: now,
    }

    const result = await messagesCollection.insertOne(newMessage)

    return NextResponse.json({
      message: 'Message sent successfully',
      data: {
        ...newMessage,
        _id: result.insertedId.toString(),
        senderId: newMessage.senderId.toString(),
        recipientId: newMessage.recipientId.toString(),
      },
    }, { status: 201 })

  } catch (error) {
    console.error('Send message error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
