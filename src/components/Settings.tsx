'use client'

import { useState, useEffect } from 'react'
import { Save, Key, Globe, Palette, Bell, Shield, Database, Trash2 } from 'lucide-react'

interface SettingsData {
  apiKeys: {
    groqApiKey: string
    shopifyApiKey: string
    shopifySecretKey: string
  }
  chatbot: {
    name: string
    language: string
    theme: string
    position: string
    welcomeMessage: string
    fallbackMessage: string
  }
  notifications: {
    emailAlerts: boolean
    newChatNotifications: boolean
    errorAlerts: boolean
    weeklyReports: boolean
  }
  security: {
    allowedDomains: string[]
    rateLimitEnabled: boolean
    maxRequestsPerMinute: number
  }
}

export default function Settings() {
  const [settings, setSettings] = useState<SettingsData>({
    apiKeys: {
      groqApiKey: '',
      shopifyApiKey: '',
      shopifySecretKey: ''
    },
    chatbot: {
      name: 'Asistente de Compras',
      language: 'es',
      theme: 'light',
      position: 'bottom-right',
      welcomeMessage: '¡Hola! Soy tu asistente de compras. ¿En qué puedo ayudarte?',
      fallbackMessage: 'Lo siento, no pude entender tu consulta. ¿Podrías reformularla?'
    },
    notifications: {
      emailAlerts: true,
      newChatNotifications: true,
      errorAlerts: true,
      weeklyReports: false
    },
    security: {
      allowedDomains: ['localhost:3000', 'mi-tienda.com'],
      rateLimitEnabled: true,
      maxRequestsPerMinute: 60
    }
  })

  const [activeTab, setActiveTab] = useState('general')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    // Cargar configuración desde el backend
    const loadSettings = async () => {
      try {
        const response = await fetch('/api/settings')
        if (response.ok) {
          const data = await response.json()
          setSettings(data)
        }
      } catch (error) {
        console.error('Error loading settings:', error)
      }
    }

    loadSettings()
  }, [])

  const handleSave = async () => {
    setSaving(true)
    try {
      const response = await fetch('/api/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(settings)
      })

      if (response.ok) {
        setSaved(true)
        setTimeout(() => setSaved(false), 3000)
      }
    } catch (error) {
      console.error('Error saving settings:', error)
    }
    setSaving(false)
  }

  const updateSettings = (section: keyof SettingsData, field: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }))
  }

  const addDomain = () => {
    const domain = prompt('Ingresa el dominio permitido:')
    if (domain && !settings.security.allowedDomains.includes(domain)) {
      setSettings(prev => ({
        ...prev,
        security: {
          ...prev.security,
          allowedDomains: [...prev.security.allowedDomains, domain]
        }
      }))
    }
  }

  const removeDomain = (domain: string) => {
    setSettings(prev => ({
      ...prev,
      security: {
        ...prev.security,
        allowedDomains: prev.security.allowedDomains.filter(d => d !== domain)
      }
    }))
  }

  const tabs = [
    { id: 'general', name: 'General', icon: Globe },
    { id: 'apikeys', name: 'API Keys', icon: Key },
    { id: 'appearance', name: 'Apariencia', icon: Palette },
    { id: 'notifications', name: 'Notificaciones', icon: Bell },
    { id: 'security', name: 'Seguridad', icon: Shield },
    { id: 'data', name: 'Datos', icon: Database }
  ]

  return (
    <div className="flex h-full bg-white">
      {/* Sidebar */}
      <div className="w-64 border-r border-gray-200 p-4">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Configuración</h2>
        <nav className="space-y-2">
          {tabs.map((tab) => {
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-left transition-colors ${
                  activeTab === tab.id
                    ? 'bg-blue-50 text-blue-700 border border-blue-200'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{tab.name}</span>
              </button>
            )
          })}
        </nav>
      </div>

      {/* Content */}
      <div className="flex-1 p-6">
        <div className="max-w-2xl">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {tabs.find(t => t.id === activeTab)?.name}
              </h1>
              <p className="text-gray-600">
                Configura tu chatbot y plataforma de administración
              </p>
            </div>
            <button
              onClick={handleSave}
              disabled={saving}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                saved
                  ? 'bg-green-500 text-white'
                  : 'bg-blue-500 text-white hover:bg-blue-600'
              } ${saving ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Guardando...' : saved ? 'Guardado!' : 'Guardar'}</span>
            </button>
          </div>

          {/* General Settings */}
          {activeTab === 'general' && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nombre del Chatbot
                </label>
                <input
                  type="text"
                  value={settings.chatbot.name}
                  onChange={(e) => updateSettings('chatbot', 'name', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Idioma
                </label>
                <select
                  value={settings.chatbot.language}
                  onChange={(e) => updateSettings('chatbot', 'language', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="es">Español</option>
                  <option value="en">English</option>
                  <option value="fr">Français</option>
                  <option value="pt">Português</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Mensaje de Bienvenida
                </label>
                <textarea
                  value={settings.chatbot.welcomeMessage}
                  onChange={(e) => updateSettings('chatbot', 'welcomeMessage', e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Mensaje de Fallback
                </label>
                <textarea
                  value={settings.chatbot.fallbackMessage}
                  onChange={(e) => updateSettings('chatbot', 'fallbackMessage', e.target.value)}
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          )}

          {/* API Keys */}
          {activeTab === 'apikeys' && (
            <div className="space-y-6">
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <p className="text-sm text-yellow-800">
                  <strong>Importante:</strong> Nunca compartas tus API keys. Se almacenan de forma segura y encriptada.
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Groq API Key
                </label>
                <input
                  type="password"
                  value={settings.apiKeys.groqApiKey}
                  onChange={(e) => updateSettings('apiKeys', 'groqApiKey', e.target.value)}
                  placeholder="gsk_..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Obtén tu API key gratuita en <a href="https://console.groq.com" target="_blank" className="text-blue-600 hover:underline">console.groq.com</a>
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Shopify API Key
                </label>
                <input
                  type="password"
                  value={settings.apiKeys.shopifyApiKey}
                  onChange={(e) => updateSettings('apiKeys', 'shopifyApiKey', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Shopify Secret Key
                </label>
                <input
                  type="password"
                  value={settings.apiKeys.shopifySecretKey}
                  onChange={(e) => updateSettings('apiKeys', 'shopifySecretKey', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          )}

          {/* Appearance */}
          {activeTab === 'appearance' && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tema
                </label>
                <div className="grid grid-cols-2 gap-4">
                  {['light', 'dark'].map((theme) => (
                    <button
                      key={theme}
                      onClick={() => updateSettings('chatbot', 'theme', theme)}
                      className={`p-4 rounded-lg border-2 transition-all ${
                        settings.chatbot.theme === theme
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className={`w-full h-20 rounded mb-2 ${
                        theme === 'light' ? 'bg-white border' : 'bg-gray-800'
                      }`}></div>
                      <div className="text-sm font-medium capitalize">{theme}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Posición del Widget
                </label>
                <select
                  value={settings.chatbot.position}
                  onChange={(e) => updateSettings('chatbot', 'position', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="bottom-right">Abajo Derecha</option>
                  <option value="bottom-left">Abajo Izquierda</option>
                </select>
              </div>
            </div>
          )}

          {/* Notifications */}
          {activeTab === 'notifications' && (
            <div className="space-y-6">
              {Object.entries(settings.notifications).map(([key, value]) => (
                <div key={key} className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-medium text-gray-900">
                      {key === 'emailAlerts' && 'Alertas por Email'}
                      {key === 'newChatNotifications' && 'Notificaciones de Nuevos Chats'}
                      {key === 'errorAlerts' && 'Alertas de Errores'}
                      {key === 'weeklyReports' && 'Reportes Semanales'}
                    </h4>
                    <p className="text-sm text-gray-500">
                      {key === 'emailAlerts' && 'Recibe alertas importantes por email'}
                      {key === 'newChatNotifications' && 'Notificación cuando inicia un nuevo chat'}
                      {key === 'errorAlerts' && 'Alertas cuando ocurren errores en el sistema'}
                      {key === 'weeklyReports' && 'Resumen semanal de actividad y métricas'}
                    </p>
                  </div>
                  <button
                    onClick={() => updateSettings('notifications', key, !value)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      value ? 'bg-blue-600' : 'bg-gray-200'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        value ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Security */}
          {activeTab === 'security' && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Dominios Permitidos
                </label>
                <div className="space-y-2">
                  {settings.security.allowedDomains.map((domain, index) => (
                    <div key={index} className="flex items-center justify-between bg-gray-50 px-3 py-2 rounded-lg">
                      <span className="text-sm">{domain}</span>
                      <button
                        onClick={() => removeDomain(domain)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                  <button
                    onClick={addDomain}
                    className="w-full px-3 py-2 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-gray-400 hover:text-gray-800"
                  >
                    + Agregar Dominio
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-medium text-gray-900">Rate Limiting</h4>
                  <p className="text-sm text-gray-500">Limitar número de requests por minuto</p>
                </div>
                <button
                  onClick={() => updateSettings('security', 'rateLimitEnabled', !settings.security.rateLimitEnabled)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    settings.security.rateLimitEnabled ? 'bg-blue-600' : 'bg-gray-200'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      settings.security.rateLimitEnabled ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              {settings.security.rateLimitEnabled && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Máximo Requests por Minuto
                  </label>
                  <input
                    type="number"
                    value={settings.security.maxRequestsPerMinute}
                    onChange={(e) => updateSettings('security', 'maxRequestsPerMinute', parseInt(e.target.value))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              )}
            </div>
          )}

          {/* Data Management */}
          {activeTab === 'data' && (
            <div className="space-y-6">
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <h3 className="text-lg font-medium text-red-900 mb-2">Zona de Peligro</h3>
                <p className="text-sm text-red-700 mb-4">
                  Estas acciones son irreversibles. Asegúrate de tener backups antes de proceder.
                </p>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-red-900">Limpiar Conversaciones</h4>
                      <p className="text-sm text-red-700">Eliminar todas las conversaciones y mensajes</p>
                    </div>
                    <button className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700">
                      Limpiar
                    </button>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-red-900">Resetear Analytics</h4>
                      <p className="text-sm text-red-700">Eliminar todos los datos de analytics</p>
                    </div>
                    <button className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700">
                      Resetear
                    </button>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-red-900">Eliminar Cuenta</h4>
                      <p className="text-sm text-red-700">Eliminar permanentemente toda la cuenta y datos</p>
                    </div>
                    <button className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700">
                      Eliminar
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Exportar Datos</h3>
                <div className="space-y-3">
                  <button className="w-full px-4 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 text-left">
                    Exportar Conversaciones (JSON)
                  </button>
                  <button className="w-full px-4 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 text-left">
                    Exportar Analytics (CSV)
                  </button>
                  <button className="w-full px-4 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 text-left">
                    Backup Completo (ZIP)
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
