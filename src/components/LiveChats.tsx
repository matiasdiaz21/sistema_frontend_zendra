'use client'

import { useState, useEffect } from 'react'
import { Search, Filter, MessageSquare, User, Clock, MoreVertical } from 'lucide-react'

interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

interface LiveChat {
  id: string
  userId: string
  userName: string
  storeId: string
  storeName: string
  status: 'active' | 'waiting' | 'resolved'
  lastMessage: string
  lastActivity: Date
  messageCount: number
  messages: ChatMessage[]
}

export default function LiveChats() {
  const [chats, setChats] = useState<LiveChat[]>([])
  const [selectedChat, setSelectedChat] = useState<LiveChat | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'waiting' | 'resolved'>('all')

  useEffect(() => {
    // Simular datos de chats en vivo
    const mockChats: LiveChat[] = [
      {
        id: 'chat-1',
        userId: 'user-1234',
        userName: 'María González',
        storeId: 'techstore-demo',
        storeName: 'TechStore',
        status: 'active',
        lastMessage: '¿Tienen stock del iPhone 15 Pro?',
        lastActivity: new Date(Date.now() - 2 * 60 * 1000),
        messageCount: 5,
        messages: [
          { id: '1', role: 'user', content: 'Hola, necesito ayuda', timestamp: new Date(Date.now() - 10 * 60 * 1000) },
          { id: '2', role: 'assistant', content: '¡Hola! Soy tu asistente de compras. ¿En qué puedo ayudarte?', timestamp: new Date(Date.now() - 9 * 60 * 1000) },
          { id: '3', role: 'user', content: 'Busco un smartphone nuevo', timestamp: new Date(Date.now() - 8 * 60 * 1000) },
          { id: '4', role: 'assistant', content: 'Perfecto, tenemos varios modelos disponibles. ¿Tienes alguna preferencia de marca?', timestamp: new Date(Date.now() - 7 * 60 * 1000) },
          { id: '5', role: 'user', content: '¿Tienen stock del iPhone 15 Pro?', timestamp: new Date(Date.now() - 2 * 60 * 1000) }
        ]
      },
      {
        id: 'chat-2',
        userId: 'user-5678',
        userName: 'Carlos Rodríguez',
        storeId: 'techstore-demo',
        storeName: 'TechStore',
        status: 'waiting',
        lastMessage: 'Necesito ayuda con mi pedido #12345',
        lastActivity: new Date(Date.now() - 15 * 60 * 1000),
        messageCount: 3,
        messages: [
          { id: '1', role: 'user', content: 'Hola', timestamp: new Date(Date.now() - 20 * 60 * 1000) },
          { id: '2', role: 'assistant', content: '¡Hola! ¿En qué puedo ayudarte hoy?', timestamp: new Date(Date.now() - 19 * 60 * 1000) },
          { id: '3', role: 'user', content: 'Necesito ayuda con mi pedido #12345', timestamp: new Date(Date.now() - 15 * 60 * 1000) }
        ]
      },
      {
        id: 'chat-3',
        userId: 'user-9012',
        userName: 'Ana López',
        storeId: 'fashionstore',
        storeName: 'Fashion Store',
        status: 'resolved',
        lastMessage: '¡Perfecto, muchas gracias!',
        lastActivity: new Date(Date.now() - 45 * 60 * 1000),
        messageCount: 8,
        messages: [
          { id: '1', role: 'user', content: '¿Qué tallas tienen disponibles?', timestamp: new Date(Date.now() - 60 * 60 * 1000) },
          { id: '2', role: 'assistant', content: 'Tenemos tallas S, M, L y XL disponibles. ¿Cuál necesitas?', timestamp: new Date(Date.now() - 59 * 60 * 1000) },
          { id: '3', role: 'user', content: '¡Perfecto, muchas gracias!', timestamp: new Date(Date.now() - 45 * 60 * 1000) }
        ]
      }
    ]

    setChats(mockChats)
    setSelectedChat(mockChats[0])
  }, [])

  const filteredChats = chats.filter(chat => {
    const matchesSearch = chat.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         chat.lastMessage.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         chat.storeName.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === 'all' || chat.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800'
      case 'waiting':
        return 'bg-yellow-100 text-yellow-800'
      case 'resolved':
        return 'bg-gray-100 text-gray-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'active':
        return 'Activo'
      case 'waiting':
        return 'Esperando'
      case 'resolved':
        return 'Resuelto'
      default:
        return 'Desconocido'
    }
  }

  const formatTime = (date: Date) => {
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const minutes = Math.floor(diff / 60000)
    
    if (minutes < 1) return 'Ahora'
    if (minutes < 60) return `${minutes}m`
    const hours = Math.floor(minutes / 60)
    if (hours < 24) return `${hours}h`
    const days = Math.floor(hours / 24)
    return `${days}d`
  }

  return (
    <div className="flex h-full bg-white">
      {/* Chat List */}
      <div className="w-1/3 border-r border-gray-200 flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Chats en Vivo</h2>
            <div className="flex items-center space-x-2">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                {chats.filter(c => c.status === 'active').length} activos
              </span>
            </div>
          </div>

          {/* Search */}
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Buscar chats..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Filters */}
          <div className="flex space-x-2">
            {['all', 'active', 'waiting', 'resolved'].map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status as any)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                  statusFilter === status
                    ? 'bg-blue-100 text-blue-800'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {status === 'all' ? 'Todos' : getStatusText(status)}
              </button>
            ))}
          </div>
        </div>

        {/* Chat List */}
        <div className="flex-1 overflow-y-auto">
          {filteredChats.map((chat) => (
            <div
              key={chat.id}
              onClick={() => setSelectedChat(chat)}
              className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 ${
                selectedChat?.id === chat.id ? 'bg-blue-50 border-blue-200' : ''
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2 mb-1">
                    <h3 className="text-sm font-medium text-gray-900 truncate">
                      {chat.userName}
                    </h3>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(chat.status)}`}>
                      {getStatusText(chat.status)}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mb-1">{chat.storeName}</p>
                  <p className="text-sm text-gray-600 truncate">{chat.lastMessage}</p>
                </div>
                <div className="flex flex-col items-end space-y-1">
                  <span className="text-xs text-gray-400">{formatTime(chat.lastActivity)}</span>
                  <span className="inline-flex items-center justify-center w-5 h-5 text-xs font-medium text-white bg-blue-500 rounded-full">
                    {chat.messageCount}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Chat Detail */}
      <div className="flex-1 flex flex-col">
        {selectedChat ? (
          <>
            {/* Chat Header */}
            <div className="p-4 border-b border-gray-200 bg-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                    <User className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-medium text-gray-900">{selectedChat.userName}</h3>
                    <p className="text-sm text-gray-500">{selectedChat.storeName} • {selectedChat.userId}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(selectedChat.status)}`}>
                    {getStatusText(selectedChat.status)}
                  </span>
                  <button className="p-2 text-gray-400 hover:text-gray-600">
                    <MoreVertical className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {selectedChat.messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                      message.role === 'user'
                        ? 'bg-blue-500 text-white'
                        : 'bg-gray-100 text-gray-900'
                    }`}
                  >
                    <p className="text-sm">{message.content}</p>
                    <p className={`text-xs mt-1 ${
                      message.role === 'user' ? 'text-blue-100' : 'text-gray-500'
                    }`}>
                      {message.timestamp.toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Quick Actions */}
            <div className="p-4 border-t border-gray-200 bg-gray-50">
              <div className="flex space-x-2">
                <button className="px-3 py-1 bg-blue-500 text-white text-sm rounded-lg hover:bg-blue-600">
                  Tomar Control
                </button>
                <button className="px-3 py-1 bg-green-500 text-white text-sm rounded-lg hover:bg-green-600">
                  Resolver
                </button>
                <button className="px-3 py-1 bg-gray-500 text-white text-sm rounded-lg hover:bg-gray-600">
                  Transferir
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <MessageSquare className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Selecciona un chat</h3>
              <p className="text-gray-500">Elige una conversación para ver los detalles</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
