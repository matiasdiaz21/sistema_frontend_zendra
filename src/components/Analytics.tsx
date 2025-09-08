'use client'

import { useState, useEffect } from 'react'
import { BarChart3, TrendingUp, Users, MessageSquare, Clock, Calendar, Download, Filter } from 'lucide-react'

interface AnalyticsData {
  conversationsOverTime: { date: string; count: number }[]
  topQuestions: { question: string; count: number }[]
  userSatisfaction: { rating: number; count: number }[]
  responseTimeStats: { avg: number; min: number; max: number }
  conversionRate: number
  totalUsers: number
  totalConversations: number
  avgSessionDuration: number
}

export default function Analytics() {
  const [data, setData] = useState<AnalyticsData | null>(null)
  const [timeRange, setTimeRange] = useState('7d')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchAnalytics = async () => {
      setLoading(true)
      try {
        const response = await fetch(`/api/analytics?range=${timeRange}`)
        if (response.ok) {
          const analyticsData = await response.json()
          setData(analyticsData)
        } else {
          // Mock data para demo
          setData({
            conversationsOverTime: [
              { date: '2024-12-01', count: 45 },
              { date: '2024-12-02', count: 52 },
              { date: '2024-12-03', count: 38 },
              { date: '2024-12-04', count: 67 },
              { date: '2024-12-05', count: 71 },
              { date: '2024-12-06', count: 59 },
              { date: '2024-12-07', count: 83 }
            ],
            topQuestions: [
              { question: '¿Tienen stock del iPhone 15?', count: 127 },
              { question: '¿Cuál es el precio de...?', count: 89 },
              { question: '¿Cuándo llega mi pedido?', count: 76 },
              { question: '¿Tienen descuentos?', count: 54 },
              { question: '¿Cómo puedo devolver un producto?', count: 43 }
            ],
            userSatisfaction: [
              { rating: 5, count: 234 },
              { rating: 4, count: 156 },
              { rating: 3, count: 45 },
              { rating: 2, count: 12 },
              { rating: 1, count: 8 }
            ],
            responseTimeStats: { avg: 1.2, min: 0.3, max: 4.8 },
            conversionRate: 23.5,
            totalUsers: 1247,
            totalConversations: 3456,
            avgSessionDuration: 4.2
          })
        }
      } catch (error) {
        // Mock data para demo
        setData({
          conversationsOverTime: [
            { date: '2024-12-01', count: 45 },
            { date: '2024-12-02', count: 52 },
            { date: '2024-12-03', count: 38 },
            { date: '2024-12-04', count: 67 },
            { date: '2024-12-05', count: 71 },
            { date: '2024-12-06', count: 59 },
            { date: '2024-12-07', count: 83 }
          ],
          topQuestions: [
            { question: '¿Tienen stock del iPhone 15?', count: 127 },
            { question: '¿Cuál es el precio de...?', count: 89 },
            { question: '¿Cuándo llega mi pedido?', count: 76 },
            { question: '¿Tienen descuentos?', count: 54 },
            { question: '¿Cómo puedo devolver un producto?', count: 43 }
          ],
          userSatisfaction: [
            { rating: 5, count: 234 },
            { rating: 4, count: 156 },
            { rating: 3, count: 45 },
            { rating: 2, count: 12 },
            { rating: 1, count: 8 }
          ],
          responseTimeStats: { avg: 1.2, min: 0.3, max: 4.8 },
          conversionRate: 23.5,
          totalUsers: 1247,
          totalConversations: 3456,
          avgSessionDuration: 4.2
        })
      }
      setLoading(false)
    }

    fetchAnalytics()
  }, [timeRange])

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="p-6 text-center">
        <p className="text-gray-500">Error cargando datos de analytics</p>
      </div>
    )
  }

  const maxConversations = Math.max(...data.conversationsOverTime.map(d => d.count))
  const totalSatisfactionRatings = data.userSatisfaction.reduce((sum, item) => sum + item.count, 0)
  const avgSatisfaction = data.userSatisfaction.reduce((sum, item) => sum + (item.rating * item.count), 0) / totalSatisfactionRatings

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
          <p className="text-gray-600">Análisis detallado del rendimiento de tu chatbot</p>
        </div>
        <div className="flex items-center space-x-4">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="7d">Últimos 7 días</option>
            <option value="30d">Últimos 30 días</option>
            <option value="90d">Últimos 90 días</option>
          </select>
          <button className="flex items-center space-x-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600">
            <Download className="w-4 h-4" />
            <span>Exportar</span>
          </button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Usuarios</p>
              <p className="text-2xl font-bold text-gray-900">{data.totalUsers.toLocaleString()}</p>
            </div>
            <Users className="w-8 h-8 text-blue-500" />
          </div>
          <p className="text-sm text-green-600 mt-2">+12% vs período anterior</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Conversaciones</p>
              <p className="text-2xl font-bold text-gray-900">{data.totalConversations.toLocaleString()}</p>
            </div>
            <MessageSquare className="w-8 h-8 text-green-500" />
          </div>
          <p className="text-sm text-green-600 mt-2">+8% vs período anterior</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Tasa Conversión</p>
              <p className="text-2xl font-bold text-gray-900">{data.conversionRate}%</p>
            </div>
            <TrendingUp className="w-8 h-8 text-purple-500" />
          </div>
          <p className="text-sm text-green-600 mt-2">+3.2% vs período anterior</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Tiempo Respuesta</p>
              <p className="text-2xl font-bold text-gray-900">{data.responseTimeStats.avg}s</p>
            </div>
            <Clock className="w-8 h-8 text-orange-500" />
          </div>
          <p className="text-sm text-green-600 mt-2">-0.3s vs período anterior</p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Conversations Over Time */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Conversaciones por Día</h3>
          <div className="space-y-3">
            {data.conversationsOverTime.map((item, index) => (
              <div key={index} className="flex items-center space-x-3">
                <div className="w-16 text-sm text-gray-600">
                  {new Date(item.date).toLocaleDateString('es-ES', { month: 'short', day: 'numeric' })}
                </div>
                <div className="flex-1">
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div
                      className="bg-blue-500 h-3 rounded-full transition-all duration-300"
                      style={{ width: `${(item.count / maxConversations) * 100}%` }}
                    ></div>
                  </div>
                </div>
                <div className="w-12 text-sm font-medium text-gray-900 text-right">
                  {item.count}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* User Satisfaction */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Satisfacción del Usuario</h3>
          <div className="text-center mb-6">
            <div className="text-3xl font-bold text-gray-900">{avgSatisfaction.toFixed(1)}</div>
            <div className="text-sm text-gray-500">Promedio de {totalSatisfactionRatings} calificaciones</div>
          </div>
          <div className="space-y-2">
            {data.userSatisfaction.reverse().map((item) => (
              <div key={item.rating} className="flex items-center space-x-3">
                <div className="flex items-center space-x-1">
                  <span className="text-sm font-medium text-gray-700">{item.rating}</span>
                  <span className="text-yellow-400">★</span>
                </div>
                <div className="flex-1">
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-yellow-400 h-2 rounded-full"
                      style={{ width: `${(item.count / totalSatisfactionRatings) * 100}%` }}
                    ></div>
                  </div>
                </div>
                <div className="text-sm text-gray-600 w-12 text-right">
                  {item.count}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Questions */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Preguntas Más Frecuentes</h3>
        <div className="space-y-4">
          {data.topQuestions.map((item, index) => (
            <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-4">
                <div className="w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm font-medium">
                  {index + 1}
                </div>
                <div>
                  <p className="font-medium text-gray-900">{item.question}</p>
                  <p className="text-sm text-gray-500">{item.count} veces preguntada</p>
                </div>
              </div>
              <div className="text-sm text-gray-400">
                {((item.count / data.topQuestions[0].count) * 100).toFixed(1)}%
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Performance Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h4 className="font-semibold text-gray-900 mb-3">Tiempo de Respuesta</h4>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Promedio</span>
              <span className="font-medium">{data.responseTimeStats.avg}s</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Mínimo</span>
              <span className="font-medium text-green-600">{data.responseTimeStats.min}s</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Máximo</span>
              <span className="font-medium text-red-600">{data.responseTimeStats.max}s</span>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h4 className="font-semibold text-gray-900 mb-3">Duración de Sesión</h4>
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900">{data.avgSessionDuration}</div>
            <div className="text-sm text-gray-500">minutos promedio</div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h4 className="font-semibold text-gray-900 mb-3">Tasa de Resolución</h4>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">87.3%</div>
            <div className="text-sm text-gray-500">problemas resueltos</div>
          </div>
        </div>
      </div>
    </div>
  )
}
