// Messages Page for Students

'use client'

import { useState, useEffect, useRef, useCallback, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { useAuth } from '@/contexts/auth-context'
import { useToast } from '@/contexts/toast-context'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { cn } from '@/lib/utils'
import { Loader2, Send, MessageSquare, ArrowLeft } from 'lucide-react'

interface User {
  _id: string
  name: string
  email: string
  role: string
  company?: string
  branch?: string
}

interface Message {
  _id: string
  content: string
  senderId: string
  recipientId: string
  createdAt: string
  sender?: User
  recipient?: User
}

interface Conversation {
  partner: User | null
  lastMessage: Message | null
  unreadCount: number
}

function MessagesContent() {
  const { user } = useAuth()
  const { showToast } = useToast()
  const searchParams = useSearchParams()
  const recipientIdFromUrl = searchParams.get('to')
  
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [selectedPartner, setSelectedPartner] = useState<User | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [newMessage, setNewMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [loadingPartner, setLoadingPartner] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const hasInitialized = useRef(false)

  const fetchConversations = useCallback(async () => {
    try {
      const res = await fetch('/api/messages/conversations')
      if (res.ok) {
        const data = await res.json()
        setConversations(data.conversations || [])
        return data.conversations || []
      }
    } catch (error) {
      console.error('Error fetching conversations:', error)
    }
    return []
  }, [])

  const fetchUserById = useCallback(async (userId: string): Promise<User | null> => {
    try {
      // Try to get user directly by ID first
      const res = await fetch(`/api/users/${userId}`)
      if (res.ok) {
        const data = await res.json()
        if (data.user) {
          return data.user
        }
      }
      // Fallback to alumni list
      const alumniRes = await fetch('/api/alumni')
      if (alumniRes.ok) {
        const data = await alumniRes.json()
        const foundUser = data.alumni?.find((a: User) => a._id === userId)
        if (foundUser) {
          return foundUser
        }
      }
    } catch (error) {
      console.error('Error fetching user:', error)
    }
    return null
  }, [])

  const fetchMessages = useCallback(async (partnerId: string) => {
    try {
      const res = await fetch(`/api/messages?recipientId=${partnerId}`)
      if (res.ok) {
        const data = await res.json()
        setMessages(data.messages || [])
      }
    } catch (error) {
      console.error('Error fetching messages:', error)
    }
  }, [])

  // Initial load - fetch conversations and handle URL parameter
  useEffect(() => {
    if (hasInitialized.current) return
    hasInitialized.current = true

    const initializeChat = async () => {
      setLoading(true)
      const convos = await fetchConversations()
      
      if (recipientIdFromUrl) {
        // Check if conversation already exists
        const existingConvo = convos.find((c: Conversation) => c.partner?._id === recipientIdFromUrl)
        
        if (existingConvo?.partner) {
          setSelectedPartner(existingConvo.partner)
        } else {
          // Fetch user info for new conversation
          setLoadingPartner(true)
          const foundUser = await fetchUserById(recipientIdFromUrl)
          if (foundUser) {
            setSelectedPartner(foundUser)
          }
          setLoadingPartner(false)
        }
      }
      
      setLoading(false)
    }

    initializeChat()
  }, [recipientIdFromUrl, fetchConversations, fetchUserById])

  // Fetch messages when partner changes
  useEffect(() => {
    if (selectedPartner) {
      fetchMessages(selectedPartner._id)
    }
  }, [selectedPartner, fetchMessages])

  // Scroll to bottom when messages change
  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newMessage.trim() || !selectedPartner) return

    setSending(true)
    try {
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipientId: selectedPartner._id,
          content: newMessage,
        }),
      })

      if (res.ok) {
        setNewMessage('')
        await fetchMessages(selectedPartner._id)
        await fetchConversations()
      } else {
        const data = await res.json()
        showToast(data.error || 'Failed to send message', 'error')
      }
    } catch {
      showToast('Failed to send message', 'error')
    } finally {
      setSending(false)
    }
  }

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  if (loadingPartner) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Messages</h1>
        <p className="text-muted-foreground">Chat with alumni for guidance and mentorship</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-3 h-[calc(100vh-220px)]">
        {/* Conversations List */}
        <Card className={cn("lg:col-span-1", selectedPartner && "hidden lg:block")}>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <MessageSquare className="w-5 h-5" />
              Conversations
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-[calc(100vh-340px)]">
              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                </div>
              ) : conversations.length > 0 ? (
                <div className="space-y-1 px-4 pb-4">
                  {conversations.map((convo) => (
                    <button
                      key={convo.partner?._id}
                      onClick={() => setSelectedPartner(convo.partner)}
                      className={cn(
                        "w-full text-left p-3 rounded-lg transition-colors",
                        selectedPartner?._id === convo.partner?._id
                          ? "bg-primary/10"
                          : "hover:bg-muted/50"
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10">
                          <AvatarFallback>{getInitials(convo.partner?.name || 'U')}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">{convo.partner?.name}</p>
                          {convo.lastMessage && (
                            <p className="text-sm text-muted-foreground truncate">
                              {convo.lastMessage.content}
                            </p>
                          )}
                        </div>
                        {convo.unreadCount > 0 && (
                          <span className="flex-shrink-0 w-5 h-5 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center">
                            {convo.unreadCount}
                          </span>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground px-4">
                  <p>No conversations yet.</p>
                  <p className="text-sm mt-1">Start by messaging an alumni!</p>
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Chat Area */}
        <Card className={cn("lg:col-span-2 flex flex-col", !selectedPartner && "hidden lg:flex")}>
          {selectedPartner ? (
            <>
              <CardHeader className="pb-3 border-b">
                <div className="flex items-center gap-3">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="lg:hidden"
                    onClick={() => setSelectedPartner(null)}
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </Button>
                  <Avatar className="h-10 w-10">
                    <AvatarFallback>{getInitials(selectedPartner.name)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <CardTitle className="text-lg">{selectedPartner.name}</CardTitle>
                    <p className="text-sm text-muted-foreground">
                      {selectedPartner.company || selectedPartner.branch || 'Alumni'}
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col p-0 min-h-0">
                <ScrollArea className="flex-1 p-4">
                  <div className="space-y-4">
                    {messages.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground">
                        <p>No messages yet. Start the conversation!</p>
                      </div>
                    ) : (
                      messages.map((message) => (
                        <div
                          key={message._id}
                          className={cn(
                            "flex",
                            message.senderId === user?._id ? "justify-end" : "justify-start"
                          )}
                        >
                          <div
                            className={cn(
                              "max-w-[70%] rounded-lg px-4 py-2",
                              message.senderId === user?._id
                                ? "bg-primary text-primary-foreground"
                                : "bg-muted"
                            )}
                          >
                            <p className="text-sm">{message.content}</p>
                            <p className={cn(
                              "text-xs mt-1",
                              message.senderId === user?._id
                                ? "text-primary-foreground/70"
                                : "text-muted-foreground"
                            )}>
                              {new Date(message.createdAt).toLocaleTimeString([], { 
                                hour: '2-digit', 
                                minute: '2-digit' 
                              })}
                            </p>
                          </div>
                        </div>
                      ))
                    )}
                    <div ref={messagesEndRef} />
                  </div>
                </ScrollArea>
                <form onSubmit={sendMessage} className="p-4 border-t flex gap-2">
                  <Input
                    placeholder="Type a message..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    disabled={sending}
                  />
                  <Button type="submit" disabled={sending || !newMessage.trim()}>
                    {sending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                  </Button>
                </form>
              </CardContent>
            </>
          ) : (
            <CardContent className="flex-1 flex items-center justify-center">
              <div className="text-center text-muted-foreground">
                <MessageSquare className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>Select a conversation to start chatting</p>
              </div>
            </CardContent>
          )}
        </Card>
      </div>
    </div>
  )
}

export default function StudentMessagesPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    }>
      <MessagesContent />
    </Suspense>
  )
}
