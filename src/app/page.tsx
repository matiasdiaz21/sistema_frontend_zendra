'use client'

import { useState } from 'react'
import AuthWrapper, { useAuth } from '@/components/AuthWrapper'
import Header from '@/components/Header'
import Sidebar from '@/components/Sidebar'
import Dashboard from '@/components/Dashboard'
import LiveChats from '@/components/LiveChats'
import Integration from '@/components/Integration'
import Analytics from '@/components/Analytics'
import Settings from '@/components/Settings'
import ChatInterface from '@/components/ChatInterface'
import UnifiedChat from '@/components/UnifiedChat'
import ChannelConfig from '@/components/ChannelConfig'
import { LayoutDashboard, MessageSquare, Code, BarChart3, Settings as SettingsIcon, MessageCircle, Zap, Radio } from 'lucide-react'

function AdminPanel() {
  const { user, logout } = useAuth()
  const [activeTab, setActiveTab] = useState('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const tabs = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
    { id: 'unified-chat', name: 'Chat Unificado', icon: Radio },
    { id: 'live-chats', name: 'Live Chats', icon: MessageSquare },
    { id: 'channels', name: 'Canales', icon: Zap },
    { id: 'integration', name: 'Integration', icon: Code },
    { id: 'analytics', name: 'Analytics', icon: BarChart3 },
    { id: 'settings', name: 'Settings', icon: SettingsIcon },
    { id: 'chat', name: 'Chat Test', icon: MessageCircle },
  ]

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />
      case 'unified-chat':
        return <UnifiedChat />
      case 'live-chats':
        return <LiveChats />
      case 'channels':
        return <ChannelConfig />
      case 'integration':
        return <Integration />
      case 'analytics':
        return <Analytics />
      case 'settings':
        return <Settings />
      case 'chat':
        return <ChatInterface />
      default:
        return <Dashboard />
    }
  }

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <Sidebar 
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        activeTab={activeTab} 
        onTabChange={setActiveTab}
        tabs={tabs}
      />

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden lg:pl-72">
        {/* Header */}
        <Header 
          onMenuClick={() => setSidebarOpen(!sidebarOpen)}
          title={`Chatbot Admin Panel - ${user?.name || user?.email}`}
          user={user}
          onLogout={logout}
        />

        {/* Content area */}
        <main className="flex-1 overflow-y-auto">
          {renderContent()}
        </main>
      </div>
    </div>
  )
}

export default function Home() {
  return (
    <AuthWrapper>
      <AdminPanel />
    </AuthWrapper>
  )
}
