'use client'

import { useState, useEffect } from 'react'
import { Settings, Plus, Trash2, Eye, EyeOff, Save, AlertCircle, CheckCircle } from 'lucide-react'

interface ChannelConfig {
  id: string
  channel: string
  isActive: boolean
  webhookUrl?: string
  createdAt: string
  updatedAt: string
}

interface ConfigForm {
  whatsapp: {
    accessToken: string
    phoneNumberId: string
    verifyToken: string
    webhookUrl: string
  }
  facebook: {
    accessToken: string
    pageId: string
    verifyToken: string
    webhookUrl: string
  }
}

export default function ChannelConfig() {
  const [configs, setConfigs] = useState<ChannelConfig[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState<string | null>(null)
  const [showTokens, setShowTokens] = useState<{[key: string]: boolean}>({})
  const [activeTab, setActiveTab] = useState('whatsapp')
  const [message, setMessage] = useState<{type: 'success' | 'error', text: string} | null>(null)

  const [form, setForm] = useState<ConfigForm>({
    whatsapp: {
      accessToken: '',
      phoneNumberId: '',
      verifyToken: '',
      webhookUrl: ''
    },
    facebook: {
      accessToken: '',
      pageId: '',
      verifyToken: '',
      webhookUrl: ''
    }
  })

  const channels = [
    {
      id: 'whatsapp',
      name: 'WhatsApp Business',
      icon: '📱',
      color: 'bg-green-500',
      description: 'Conecta con WhatsApp Business API'
    },
    {
      id: 'facebook',
      name: 'Facebook Messenger',
      icon: '📘',
      color: 'bg-blue-500',
      description: 'Conecta con Facebook Messenger'
    }
  ]

  useEffect(() => {
    fetchConfigs()
  }, [])

  const fetchConfigs = async () => {
    try {
      const response = await fetch('/api/channels/config?userId=demo-user')
      const data = await response.json()
      
      if (data.success) {
        setConfigs(data.configs)
      }
    } catch (error) {
      console.error('Error fetching configs:', error)
      showMessage('error', 'Error al cargar configuraciones')
    } finally {
      setLoading(false)
    }
  }

  const saveConfig = async (channel: string) => {
    setSaving(channel)
    
    try {
      const configData = form[channel as keyof ConfigForm]
      
      const response = await fetch(`/api/channels/config/${channel}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          userId: 'demo-user',
          ...configData
        })
      })

      const data = await response.json()
      
      if (data.success) {
        showMessage('success', `${channel} configurado correctamente`)
        await fetchConfigs()
      } else {
        showMessage('error', data.error || 'Error al guardar configuración')
      }
    } catch (error) {
      console.error('Error saving config:', error)
      showMessage('error', 'Error al guardar configuración')
    } finally {
      setSaving(null)
    }
  }

  const toggleTokenVisibility = (field: string) => {
    setShowTokens(prev => ({
      ...prev,
      [field]: !prev[field]
    }))
  }

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text })
    setTimeout(() => setMessage(null), 5000)
  }

  const updateForm = (channel: string, field: string, value: string) => {
    setForm(prev => ({
      ...prev,
      [channel]: {
        ...prev[channel as keyof ConfigForm],
        [field]: value
      }
    }))
  }

  const getChannelStatus = (channelId: string) => {
    const config = configs.find(c => c.channel === channelId)
    return config?.isActive ? 'Activo' : 'Inactivo'
  }

  const isChannelActive = (channelId: string) => {
    const config = configs.find(c => c.channel === channelId)
    return config?.isActive || false
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Configuración de Canales</h1>
        <p className="text-gray-600">
          Configura las integraciones con WhatsApp Business y Facebook Messenger para centralizar todos los chats.
        </p>
      </div>

      {message && (
        <div className={`mb-6 p-4 rounded-lg flex items-center space-x-2 ${
          message.type === 'success' 
            ? 'bg-green-50 text-green-800 border border-green-200' 
            : 'bg-red-50 text-red-800 border border-red-200'
        }`}>
          {message.type === 'success' ? (
            <CheckCircle className="w-5 h-5" />
          ) : (
            <AlertCircle className="w-5 h-5" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      {/* Estado de canales */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {channels.map((channel) => (
          <div key={channel.id} className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className={`w-12 h-12 ${channel.color} rounded-lg flex items-center justify-center text-white text-xl`}>
                  {channel.icon}
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{channel.name}</h3>
                  <p className="text-sm text-gray-500">{channel.description}</p>
                </div>
              </div>
              <div className={`px-3 py-1 rounded-full text-sm font-medium ${
                isChannelActive(channel.id)
                  ? 'bg-green-100 text-green-800'
                  : 'bg-gray-100 text-gray-600'
              }`}>
                {getChannelStatus(channel.id)}
              </div>
            </div>
            
            <button
              onClick={() => setActiveTab(channel.id)}
              className="w-full px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              <Settings className="w-4 h-4 inline mr-2" />
              Configurar
            </button>
          </div>
        ))}
      </div>

      {/* Tabs de configuración */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            {channels.map((channel) => (
              <button
                key={channel.id}
                onClick={() => setActiveTab(channel.id)}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === channel.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                {channel.icon} {channel.name}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'whatsapp' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Configuración de WhatsApp Business
                </h3>
                <p className="text-gray-600 mb-6">
                  Para configurar WhatsApp, necesitas una cuenta de WhatsApp Business y acceso a la API de Meta.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Access Token
                  </label>
                  <div className="relative">
                    <input
                      type={showTokens.whatsapp_token ? 'text' : 'password'}
                      value={form.whatsapp.accessToken}
                      onChange={(e) => updateForm('whatsapp', 'accessToken', e.target.value)}
                      placeholder="Tu WhatsApp Business Access Token"
                      className="w-full px-4 py-2 pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    <button
                      type="button"
                      onClick={() => toggleTokenVisibility('whatsapp_token')}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showTokens.whatsapp_token ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Phone Number ID
                  </label>
                  <input
                    type="text"
                    value={form.whatsapp.phoneNumberId}
                    onChange={(e) => updateForm('whatsapp', 'phoneNumberId', e.target.value)}
                    placeholder="ID del número de teléfono de WhatsApp Business"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Verify Token
                  </label>
                  <input
                    type="text"
                    value={form.whatsapp.verifyToken}
                    onChange={(e) => updateForm('whatsapp', 'verifyToken', e.target.value)}
                    placeholder="Token de verificación para webhook"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Webhook URL
                  </label>
                  <input
                    type="url"
                    value={form.whatsapp.webhookUrl}
                    onChange={(e) => updateForm('whatsapp', 'webhookUrl', e.target.value)}
                    placeholder="https://tu-dominio.com/api/channels/webhook/whatsapp"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    Esta URL debe estar configurada en tu aplicación de WhatsApp Business
                  </p>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  onClick={() => saveConfig('whatsapp')}
                  disabled={saving === 'whatsapp'}
                  className="px-6 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
                >
                  {saving === 'whatsapp' ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  <span>{saving === 'whatsapp' ? 'Guardando...' : 'Guardar Configuración'}</span>
                </button>
              </div>
            </div>
          )}

          {activeTab === 'facebook' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Configuración de Facebook Messenger
                </h3>
                <p className="text-gray-600 mb-6">
                  Para configurar Facebook Messenger, necesitas una página de Facebook y una aplicación en Meta for Developers.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Page Access Token
                  </label>
                  <div className="relative">
                    <input
                      type={showTokens.facebook_token ? 'text' : 'password'}
                      value={form.facebook.accessToken}
                      onChange={(e) => updateForm('facebook', 'accessToken', e.target.value)}
                      placeholder="Tu Facebook Page Access Token"
                      className="w-full px-4 py-2 pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    <button
                      type="button"
                      onClick={() => toggleTokenVisibility('facebook_token')}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showTokens.facebook_token ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Page ID
                  </label>
                  <input
                    type="text"
                    value={form.facebook.pageId}
                    onChange={(e) => updateForm('facebook', 'pageId', e.target.value)}
                    placeholder="ID de tu página de Facebook"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Verify Token
                  </label>
                  <input
                    type="text"
                    value={form.facebook.verifyToken}
                    onChange={(e) => updateForm('facebook', 'verifyToken', e.target.value)}
                    placeholder="Token de verificación para webhook"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Webhook URL
                  </label>
                  <input
                    type="url"
                    value={form.facebook.webhookUrl}
                    onChange={(e) => updateForm('facebook', 'webhookUrl', e.target.value)}
                    placeholder="https://tu-dominio.com/api/channels/webhook/facebook"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    Esta URL debe estar configurada en tu aplicación de Facebook
                  </p>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  onClick={() => saveConfig('facebook')}
                  disabled={saving === 'facebook'}
                  className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
                >
                  {saving === 'facebook' ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  <span>{saving === 'facebook' ? 'Guardando...' : 'Guardar Configuración'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Instrucciones */}
      <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-blue-900 mb-4">
          📋 Instrucciones de Configuración
        </h3>
        <div className="space-y-4 text-blue-800">
          <div>
            <h4 className="font-medium">Para WhatsApp Business:</h4>
            <ol className="list-decimal list-inside mt-2 space-y-1 text-sm">
              <li>Crea una aplicación en Meta for Developers</li>
              <li>Configura WhatsApp Business API</li>
              <li>Obtén tu Access Token y Phone Number ID</li>
              <li>Configura el webhook con la URL proporcionada</li>
            </ol>
          </div>
          
          <div>
            <h4 className="font-medium">Para Facebook Messenger:</h4>
            <ol className="list-decimal list-inside mt-2 space-y-1 text-sm">
              <li>Crea una aplicación en Meta for Developers</li>
              <li>Agrega el producto Messenger</li>
              <li>Genera un Page Access Token</li>
              <li>Configura el webhook con la URL proporcionada</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  )
}
