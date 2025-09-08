'use client'

import { useState, useEffect } from 'react'
import { TrendingUp, MessageSquare, Users, ShoppingCart, Activity, AlertCircle } from 'lucide-react'

interface DashboardStats {
  totalChats: number
  activeUsers: number
  conversions: number
  responseTime: number
  satisfaction: number
  todayChats: number
}

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalChats: 0,
    activeUsers: 0,
    conversions: 0,
    responseTime: 0,
    satisfaction: 0,
    todayChats: 0
  })

  const [recentActivity, setRecentActivity] = useState([
    { id: 1, type: 'chat', message: 'Nueva conversación iniciada', time: '2 min ago', user: 'Usuario #1234' },
    { id: 2, type: 'conversion', message: 'Producto agregado al carrito', time: '5 min ago', user: 'Usuario #5678' },
    { id: 3, type: 'integration', message: 'Nueva tienda integrada', time: '15 min ago', user: 'TechStore Demo' },
    { id: 4, type: 'chat', message: 'Consulta sobre precios', time: '23 min ago', user: 'Usuario #9012' },
  ])

  useEffect(() => {
    // Simular carga de datos del backend
    const fetchStats = async () => {
      try {
        const response = await fetch('/api/dashboard/stats')
        if (response.ok) {
          const data = await response.json()
          setStats(data)
        } else {
          // Datos mock para demo
          setStats({
            totalChats: 1247,
            activeUsers: 23,
            conversions: 89,
            responseTime: 1.2,
            satisfaction: 4.7,
            todayChats: 156
          })
        }
      } catch (error) {
        // Datos mock para demo
        setStats({
          totalChats: 1247,
          activeUsers: 23,
          conversions: 89,
          responseTime: 1.2,
          satisfaction: 4.7,
          todayChats: 156
        })
      }
    }

    fetchStats()
    const interval = setInterval(fetchStats, 30000) // Actualizar cada 30 segundos

    return () => clearInterval(interval)
  }, [])

  const statCards = [
    {
      title: 'Total Conversaciones',
      value: stats.totalChats.toLocaleString(),
      change: '+12%',
      changeType: 'positive',
      icon: MessageSquare,
      color: 'bg-blue-500'
    },
    {
      title: 'Usuarios Activos',
      value: stats.activeUsers.toString(),
      change: '+5%',
      changeType: 'positive',
      icon: Users,
      color: 'bg-green-500'
    },
    {
      title: 'Conversiones Hoy',
      value: stats.conversions.toString(),
      change: '+23%',
      changeType: 'positive',
      icon: ShoppingCart,
      color: 'bg-purple-500'
    },
    {
      title: 'Tiempo Respuesta',
      value: `${stats.responseTime}s`,
      change: '-8%',
      changeType: 'positive',
      icon: Activity,
      color: 'bg-orange-500'
    }
  ]

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'chat':
        return <MessageSquare className="w-4 h-4 text-blue-500" />
      case 'conversion':
        return <ShoppingCart className="w-4 h-4 text-green-500" />
      case 'integration':
        return <Activity className="w-4 h-4 text-purple-500" />
      default:
        return <AlertCircle className="w-4 h-4 text-gray-500" />
    }
  }

  return (
    <div className="p-6 space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg p-6 text-white">
        <h1 className="text-2xl font-bold mb-2">¡Bienvenido al Panel de Administración!</h1>
        <p className="text-blue-100">
          Gestiona tu chatbot, monitorea conversaciones y optimiza la experiencia de tus clientes.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => {
          const Icon = stat.icon
          return (
            <div key={index} className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
                </div>
                <div className={`${stat.color} p-3 rounded-lg`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
              <div className="mt-4 flex items-center">
                <span className={`text-sm font-medium ${
                  stat.changeType === 'positive' ? 'text-green-600' : 'text-red-600'
                }`}>
                  {stat.change}
                </span>
                <span className="text-sm text-gray-500 ml-2">vs mes anterior</span>
              </div>
            </div>
          )
        })}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activity */}
        <div className="lg:col-span-2 bg-white rounded-lg p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900">Actividad Reciente</h2>
            <button className="text-sm text-blue-600 hover:text-blue-800">Ver todo</button>
          </div>
          <div className="space-y-4">
            {recentActivity.map((activity) => (
              <div key={activity.id} className="flex items-start space-x-3 p-3 hover:bg-gray-50 rounded-lg">
                <div className="flex-shrink-0 mt-1">
                  {getActivityIcon(activity.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900">{activity.message}</p>
                  <p className="text-sm text-gray-500">{activity.user}</p>
                </div>
                <div className="flex-shrink-0 text-xs text-gray-400">
                  {activity.time}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Stats */}
        <div className="space-y-6">
          {/* Performance */}
          <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Rendimiento</h3>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">Satisfacción</span>
                  <span className="font-medium">{stats.satisfaction}/5.0</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-green-500 h-2 rounded-full" 
                    style={{ width: `${(stats.satisfaction / 5) * 100}%` }}
                  ></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">Chats Hoy</span>
                  <span className="font-medium">{stats.todayChats}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-500 h-2 rounded-full" 
                    style={{ width: `${Math.min((stats.todayChats / 200) * 100, 100)}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Acciones Rápidas</h3>
            <div className="space-y-3">
              <button className="w-full text-left p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors">
                <div className="font-medium text-gray-900">Ver Chats Activos</div>
                <div className="text-sm text-gray-500">Monitorear conversaciones en tiempo real</div>
              </button>
              <button className="w-full text-left p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors">
                <div className="font-medium text-gray-900">Configurar Widget</div>
                <div className="text-sm text-gray-500">Personalizar apariencia y comportamiento</div>
              </button>
              <button className="w-full text-left p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors">
                <div className="font-medium text-gray-900">Exportar Datos</div>
                <div className="text-sm text-gray-500">Descargar reportes y analytics</div>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Integration Status */}
      <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Estado de Integraciones</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex items-center space-x-3 p-4 bg-green-50 rounded-lg">
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            <div>
              <div className="font-medium text-gray-900">Groq AI</div>
              <div className="text-sm text-gray-500">Conectado</div>
            </div>
          </div>
          <div className="flex items-center space-x-3 p-4 bg-yellow-50 rounded-lg">
            <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
            <div>
              <div className="font-medium text-gray-900">Shopify</div>
              <div className="text-sm text-gray-500">Modo Demo</div>
            </div>
          </div>
          <div className="flex items-center space-x-3 p-4 bg-green-50 rounded-lg">
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            <div>
              <div className="font-medium text-gray-900">Widget</div>
              <div className="text-sm text-gray-500">Activo</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
