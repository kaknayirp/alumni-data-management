// Conversations API Route
// Returns list of conversations for the current user

import { NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { getDatabase } from '@/lib/mongodb'
import { ObjectId } from 'mongodb'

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
    const messagesCollection = db.collection('messages')
    const usersCollection = db.collection('users')

    // Get all unique conversation partners
    const sentMessages = await messagesCollection.distinct('recipientId', {
      senderId: new ObjectId(currentUser.userId)
    })
    
    const receivedMessages = await messagesCollection.distinct('senderId', {
      recipientId: new ObjectId(currentUser.userId)
    })

    // Combine and deduplicate
    const partnerIds = [...new Set([
      ...sentMessages.map(id => id.toString()),
      ...receivedMessages.map(id => id.toString())
    ])]

    // Get partner details and last message for each conversation
    const conversations = await Promise.all(
      partnerIds.map(async (partnerId) => {
        const partner = await usersCollection.findOne(
          { _id: new ObjectId(partnerId) },
          { projection: { password: 0 } }
        )

        // Get last message
        const lastMessage = await messagesCollection
          .find({
            $or: [
              { senderId: new ObjectId(currentUser.userId), recipientId: new ObjectId(partnerId) },
              { senderId: new ObjectId(partnerId), recipientId: new ObjectId(currentUser.userId) },
            ]
          })
          .sort({ createdAt: -1 })
          .limit(1)
          .toArray()

        // Count unread messages
        const unreadCount = await messagesCollection.countDocuments({
          senderId: new ObjectId(partnerId),
          recipientId: new ObjectId(currentUser.userId),
          read: false,
        })

        return {
          partner: partner ? { ...partner, _id: partner._id.toString() } : null,
          lastMessage: lastMessage[0] ? {
            ...lastMessage[0],
            _id: lastMessage[0]._id.toString(),
            senderId: lastMessage[0].senderId.toString(),
            recipientId: lastMessage[0].recipientId.toString(),
          } : null,
          unreadCount,
        }
      })
    )

    // Sort by last message time
    conversations.sort((a, b) => {
      if (!a.lastMessage) return 1
      if (!b.lastMessage) return -1
      return new Date(b.lastMessage.createdAt).getTime() - new Date(a.lastMessage.createdAt).getTime()
    })

    return NextResponse.json({
      conversations,
    })

  } catch (error) {
    console.error('Get conversations error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
