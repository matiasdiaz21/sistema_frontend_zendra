'use client'

import { useState, useEffect } from 'react'
import { Copy, Check, Code, Globe, Smartphone, Monitor, Plus, Key, Trash2, Edit } from 'lucide-react'

interface ApiKey {
  id: string
  userId: string
  keyValue: string
  domain: string
  name: string
  isActive: boolean
  lastUsed?: string | null
  usageCount: number
  createdAt: string
}

export default function Integration() {
  const [copied, setCopied] = useState(false)
  const [selectedPlatform, setSelectedPlatform] = useState('generic')
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([])
  const [selectedApiKey, setSelectedApiKey] = useState<ApiKey | null>(null)
  
  // Ensure selectedApiKey is always in sync with apiKeys
  useEffect(() => {
    if (apiKeys.length > 0 && !selectedApiKey) {
      setSelectedApiKey(apiKeys[0]);
    } else if (apiKeys.length === 0) {
      setSelectedApiKey(null);
    } else if (selectedApiKey && !apiKeys.some(k => k.id === selectedApiKey.id)) {
      setSelectedApiKey(apiKeys[0]);
    }
  }, [apiKeys, selectedApiKey]);
  const [error, setError] = useState<string | null>(null)
  const [showAddModal, setShowAddModal] = useState(false)
  const [newDomain, setNewDomain] = useState('')
  const [newKeyName, setNewKeyName] = useState('')
  const [loading, setLoading] = useState(false)

  const baseUrl = 'https://tu-dominio.com' // Cambiar por tu dominio real
  const widgetUrl = `${baseUrl}/chatbot-widget.js`

  const platforms = [
    { id: 'generic', name: 'Sitio Web General', icon: Globe },
    { id: 'shopify', name: 'Shopify', icon: Monitor },
    { id: 'woocommerce', name: 'WooCommerce', icon: Code },
    { id: 'mobile', name: 'App Móvil', icon: Smartphone }
  ]

  useEffect(() => {
    fetchApiKeys()
  }, [])

  const fetchApiKeys = async () => {
    try {
      const response = await fetch('/api/api-keys', {
        credentials: 'include' // Include cookies for authentication
      });
      
      if (response.ok) {
        const keys = await response.json()
        setApiKeys(keys)
        if (keys.length > 0 && !selectedApiKey) {
          setSelectedApiKey(keys[0])
        }
      } else if (response.status === 401) {
        // Handle unauthorized (not logged in)
        window.location.href = '/login?redirect=/integration';
      }
    } catch (error) {
      console.error('Error fetching API keys:', error)
    }
  }

  const createApiKey = async () => {
    if (!newDomain.trim()) {
      alert('Por favor ingresa un dominio válido');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/api-keys', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          domain: newDomain.trim(),
          name: newKeyName.trim() || `Key for ${newDomain.trim()}`
        })
      });

      const data = await response.json();
      
      if (response.ok) {
        setApiKeys(prev => [data, ...prev]);
        setSelectedApiKey(data);
        setShowAddModal(false);
        setNewDomain('');
        setNewKeyName('');
        
        // Show the API key to the user (it won't be shown again)
        alert(`¡API Key creada con éxito!\n\nGuarda esta clave en un lugar seguro:\n${data.keyValue}\n\n${data.message}`);
      } else {
        throw new Error(data.error || 'Error al crear la API key');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Error al crear la API key';
      console.error('Error creating API key:', error);
      setError(errorMessage);
      alert(errorMessage);
    } finally {
      setLoading(false);
    }
  }

  const deleteApiKey = async (keyId: string) => {
    if (!confirm('¿Estás seguro de que quieres eliminar esta API key? Esta acción no se puede deshacer.')) return;

    try {
      const response = await fetch(`/api/api-keys/${keyId}`, {
        method: 'DELETE',
        credentials: 'include'
      });

      const data = await response.json();

      if (response.ok) {
        setApiKeys(prev => prev.filter(key => key.id !== keyId));
        setSelectedApiKey(prev => prev?.id === keyId ? null : prev);
        alert(data.message || 'API key eliminada correctamente');
        if (selectedApiKey?.id === keyId) {
          const remaining = apiKeys.filter(key => key.id !== keyId)
          setSelectedApiKey(remaining.length > 0 ? remaining[0] : null)
        }
      }
    } catch (error) {
      console.error('Error deleting API key:', error)
    }
  }

  const getIntegrationCode = (apiKeyObj: ApiKey | null) => {
    if (!apiKeyObj) return '';
    
    const apiKey = apiKeyObj.keyValue;
    const domain = apiKeyObj.domain;
    
    switch (selectedPlatform) {
      case 'shopify':
        return `<!-- Agregar en theme.liquid antes de </body> -->
<script>
  window.CHATBOT_API_URL = '${baseUrl}';
  window.CHATBOT_API_KEY = '${apiKey}';
  window.CHATBOT_STORE_ID = '${domain}';
  window.CHATBOT_STORE_ID = '{{ shop.permanent_domain }}';
  window.CHATBOT_PLATFORM = 'shopify';
</script>
<script src="${widgetUrl}"></script>`

      case 'woocommerce':
        return `<!-- Agregar en functions.php de tu tema -->
<?php
function add_chatbot_widget() {
    ?>
    <script>
        window.CHATBOT_API_URL = '${baseUrl}';
        window.CHATBOT_API_KEY = '${apiKey}';
        window.CHATBOT_STORE_ID = '<?php echo get_site_url(); ?>';
        window.CHATBOT_PLATFORM = 'woocommerce';
    </script>
    <script src="${widgetUrl}"></script>
    <?php
}
add_action('wp_footer', 'add_chatbot_widget');
?>`

      case 'mobile':
        return `// React Native / Expo
import { WebView } from 'react-native-webview';

const chatbotHTML = \`
<!DOCTYPE html>
<html>
<head>
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body>
    <script>
        window.CHATBOT_API_URL = '${baseUrl}';
        window.CHATBOT_API_KEY = '${apiKey}';
        window.CHATBOT_POSITION = 'bottom-right';
        window.CHATBOT_PLATFORM = 'mobile';
    </script>
    <script src="${widgetUrl}"></script>
</body>
</html>
\`;

<WebView source={{ html: chatbotHTML }} />`

      default:
        return `<!-- Integración básica - Agregar antes de </body> -->
<script>
  window.CHATBOT_API_URL = '${baseUrl}';
  window.CHATBOT_API_KEY = '${apiKey}';
  window.CHATBOT_POSITION = 'bottom-right'; // bottom-left, bottom-right
  window.CHATBOT_THEME = 'light'; // light, dark
  window.CHATBOT_LANGUAGE = 'es'; // es, en, fr, etc.
  window.CHATBOT_STORE_ID = 'mi-tienda-id';
</script>
<script src="${widgetUrl}"></script>`
    }
  }

  const copyToClipboard = (text: string, message?: string): boolean => {
    try {
      navigator.clipboard.writeText(text);
      setCopied(true);
      if (message) {
        alert(message);
      }
      setTimeout(() => setCopied(false), 2000);
      return true;
    } catch (err) {
      console.error('Error copying to clipboard:', err);
      const errorMessage = 'No se pudo copiar al portapapeles. Por favor, copia manualmente.';
      setError(errorMessage);
      alert(errorMessage);
      return false;
    }
  }

  // Render loading state
  if (loading) {
    return (
      <div className="p-6 max-w-6xl mx-auto">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
        </div>
      </div>
    );
  }

  // Render empty state when no API keys exist
  if (apiKeys.length === 0) {
    return (
      <div className="p-6 max-w-6xl mx-auto">
        <div className="text-center py-12">
          <div className="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
            <Key className="w-8 h-8 text-blue-600" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">No hay claves API</h2>
          <p className="text-gray-600 mb-6 max-w-md mx-auto">
            Crea tu primera clave API para empezar a integrar el chatbot en tu sitio web.
          </p>
          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            <Plus className="-ml-1 mr-2 h-4 w-4" />
            Crear Clave API
          </button>
        </div>
      </div>
    );
  }

  // Render main content when API keys exist
  return (
    <div className="p-6 max-w-6xl mx-auto">
      {error && (
        <div className="bg-red-50 border-l-4 border-red-400 p-4 mb-6 rounded">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          </div>
        </div>
      )}
      
      <div className="mb-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Integración del Widget</h1>
            <p className="text-gray-600">
              Integra el chatbot en tu sitio web con una sola línea de código. Compatible con todas las plataformas.
            </p>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            <Plus className="-ml-1 mr-2 h-4 w-4" />
            Nueva Clave API
          </button>
        </div>
      </div>

      {/* API Keys Management */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Tus API Keys</h2>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Agregar Acceso</span>
          </button>
        </div>

        {apiKeys.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            {apiKeys.map((key) => (
              <div
                key={key.id}
                onClick={() => setSelectedApiKey(key)}
                className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                  selectedApiKey?.id === key.id
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <Key className={`w-4 h-4 ${selectedApiKey?.id === key.id ? 'text-blue-500' : 'text-gray-400'}`} />
                    <span className="font-medium text-sm">{key.name || key.domain}</span>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <span className="font-mono text-sm bg-gray-100 px-2 py-1 rounded break-all">
                        {key.keyValue}
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          copyToClipboard(
                            key.keyValue,
                            '¡API key copiada al portapapeles! Asegúrate de guardarla en un lugar seguro.'
                          );
                        }}
                        className="text-gray-500 hover:text-gray-700 flex-shrink-0"
                        title="Copiar al portapapeles"
                      >
                        {copied ? <Check size={16} /> : <Copy size={16} />}
                      </button>
                    </div>
                    <p className="text-xs text-gray-500">
                      Usos: {key.usageCount} | 
                      Último uso: {key.lastUsed 
                        ? new Date(key.lastUsed).toLocaleString() 
                        : 'Nunca'}
                    </p>
                  </div>
                </div>
                <div className="text-xs text-gray-500 mb-2">
                  <div>Dominio: {key.domain}</div>
                  <div>Usos: {key.usageCount}</div>
                </div>
                <div className="font-mono text-xs bg-gray-100 p-2 rounded truncate">
                  {key.keyValue}
                </div>
                <div className="mt-2">
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                    key.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {key.isActive ? 'Activa' : 'Inactiva'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 bg-gray-50 rounded-lg">
            <Key className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No tienes API keys</h3>
            <p className="text-gray-500 mb-4">Crea tu primera API key para comenzar a usar el widget</p>
            <button
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Crear API Key</span>
            </button>
          </div>
        )}
      </div>

      {/* Platform Selection */}
      <div className="mb-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Selecciona tu Plataforma</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {platforms.map((platform) => {
            const Icon = platform.icon
            return (
              <button
                key={platform.id}
                onClick={() => setSelectedPlatform(platform.id)}
                className={`p-4 rounded-lg border-2 transition-all ${
                  selectedPlatform === platform.id
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <Icon className={`w-8 h-8 mx-auto mb-2 ${
                  selectedPlatform === platform.id ? 'text-blue-500' : 'text-gray-400'
                }`} />
                <div className={`text-sm font-medium ${
                  selectedPlatform === platform.id ? 'text-blue-900' : 'text-gray-700'
                }`}>
                  {platform.name}
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Integration Code - Only show when a key is selected */}
      {selectedApiKey && (
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Código de Integración</h2>
            <button
              onClick={() => copyToClipboard(
                `<script src="${widgetUrl}" data-api-key="${selectedApiKey.keyValue}" data-domain="${selectedApiKey.domain}"></script>`,
                'Código copiado al portapapeles!'
              )}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              <Copy className="w-4 h-4" />
              <span>Copiar Código</span>
            </button>
          </div>
          
          <div className="bg-gray-900 rounded-lg p-4 overflow-x-auto mb-6">
            <pre className="text-green-400 text-sm font-mono whitespace-pre-wrap">
              {getIntegrationCode(selectedApiKey)}
            </pre>
          </div>
        
          <div className="space-y-2">
            <h3 className="text-sm font-medium text-gray-700">Código de integración</h3>
            <p className="text-xs text-gray-500 mb-2">
              Copia y pega este código justo antes del cierre de la etiqueta &lt;/body&gt; en tu sitio web.
              Asegúrate de que solo aparezca una vez por página.
            </p>
            <div className="relative">
              <pre className="mt-2 p-3 bg-gray-800 text-gray-100 rounded-md text-sm font-mono overflow-x-auto">
                {`<script src="${widgetUrl}" 
  data-api-key="${selectedApiKey?.keyValue || ''}"
  data-domain="${selectedApiKey?.domain || ''}">
</script>`}
              </pre>
              <button
                onClick={() => {
                  if (selectedApiKey) {
                    copyToClipboard(
                      `<script src="${widgetUrl}" data-api-key="${selectedApiKey.keyValue}" data-domain="${selectedApiKey.domain}"></script>`,
                      'Código copiado al portapapeles!'
                    );
                  }
                }}
                className="absolute top-2 right-2 p-1 text-gray-400 hover:text-white"
                title="Copiar código"
                disabled={!selectedApiKey}
              >
                <Copy size={16} />
              </button>
            </div>
          </div>
        </div>
      )}
        <div className="mt-6 space-y-2">
          <h3 className="text-sm font-medium text-gray-700">Código de integración</h3>
          <p className="text-xs text-gray-500">
            Copia y pega este código justo antes del cierre de la etiqueta &lt;/body&gt; en tu sitio web.
            Asegúrate de que solo aparezca una vez por página.
          </p>
          <div className="relative">
            <pre className="mt-2 p-3 bg-gray-800 text-gray-100 rounded-md text-sm font-mono overflow-x-auto">
              {selectedApiKey ? `
                <script src="${widgetUrl}" 
                  data-api-key="${selectedApiKey.keyValue}"
                  data-domain="${selectedApiKey.domain}">
                </script>
              ` : '// Selecciona una API key para ver el código de integración'}
            </pre>
            <button
              onClick={() => {
                if (selectedApiKey) {
                  copyToClipboard(
                    `<script src="${widgetUrl}" data-api-key="${selectedApiKey.keyValue}" data-domain="${selectedApiKey.domain}"></script>`,
                    'Código copiado al portapapeles!'
                  );
                }
              }}
              disabled={!selectedApiKey}
              className="absolute top-2 right-2 p-1 text-gray-400 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
              title={selectedApiKey ? 'Copiar código' : 'Selecciona una API key primero'}
            >
              <Copy size={16} />
            </button>
          </div>
        </div>
      </div>

{/* Opciones de Configuración - Solo se muestra cuando hay una clave seleccionada */}
      {selectedApiKey && (
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Opciones de Configuración</h2>
          <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Variable
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Descripción
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Valor
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                <tr>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-900">
                  CHATBOT_API_URL
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">
                  URL de tu API del chatbot
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">
                  https://tu-dominio.com
                </td>
              </tr>
              <tr>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-900">
                  CHATBOT_POSITION
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">
                  Posición del widget en pantalla
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">
                  bottom-right, bottom-left
                </td>
              </tr>
              <tr>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-900">
                  CHATBOT_THEME
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">
                  Tema visual del widget
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">
                  light, dark
                </td>
              </tr>
              <tr>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-900">
                  CHATBOT_LANGUAGE
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">
                  Idioma del chatbot
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">
                  es, en, fr, pt, de
                </td>
              </tr>
              <tr>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-900">
                  CHATBOT_STORE_ID
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">
                  Identificador único de tu tienda
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">
                  mi-tienda-id
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      )}
      
      {/* Testing */}
      <div className="mb-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Probar Integración</h2>
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <div className="flex items-start space-x-3">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                <Code className="w-4 h-4 text-white" />
              </div>
            </div>
            <div>
              <h3 className="text-lg font-medium text-blue-900 mb-2">Widget de Prueba</h3>
              <p className="text-blue-700 mb-4">
                Puedes probar el widget directamente en nuestra página de demo antes de integrarlo en tu sitio.
              </p>
              <a
                href="http://localhost:8081/landing-demo.html"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
              >
                <Globe className="w-4 h-4 mr-2" />
                Ver Demo en Vivo
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Support */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">¿Necesitas Ayuda?</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="font-medium text-gray-900 mb-2">Documentación</h3>
            <p className="text-sm text-gray-600 mb-3">
              Consulta nuestra documentación completa para configuraciones avanzadas.
            </p>
            <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
              Ver Documentación →
            </button>
          </div>
          <div>
            <h3 className="font-medium text-gray-900 mb-2">Soporte Técnico</h3>
            <p className="text-sm text-gray-600 mb-3">
              ¿Problemas con la integración? Nuestro equipo está aquí para ayudarte.
            </p>
            <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
              Contactar Soporte →
            </button>
          </div>
        </div>
      </div>

      {/* Add API Key Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Agregar Nueva API Key</h3>
            
            <div className="space-y-4">
              <div>
                <label htmlFor="domain" className="block text-sm font-medium text-gray-700">
                  Dominio
                </label>
                <div className="mt-1 flex rounded-md shadow-sm">
                  <span className="inline-flex items-center rounded-l-md border border-r-0 border-gray-300 bg-gray-50 px-3 text-gray-500 sm:text-sm">
                    https://
                  </span>
                  <input
                    type="text"
                    id="domain"
                    value={newDomain}
                    onChange={(e) => setNewDomain(e.target.value)}
                    className="block w-full min-w-0 flex-1 rounded-none rounded-r-md border-gray-300 focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                    placeholder="ejemplo.com"
                  />
                </div>
                <p className="mt-1 text-xs text-gray-500">
                  Ingresa solo el dominio (ej: midominio.com) sin http:// o https://
                </p>
              </div>
              <div>
                <label htmlFor="keyName" className="block text-sm font-medium text-gray-700">
                  Nombre (opcional)
                </label>
                <input
                  type="text"
                  id="keyName"
                  value={newKeyName}
                  onChange={(e) => setNewKeyName(e.target.value)}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                  placeholder="Mi tienda principal"
                />
                <p className="mt-1 text-xs text-gray-500">
                  Un nombre descriptivo para identificar esta clave
                </p>
              </div>
            </div>

            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => {
                  setShowAddModal(false)
                  setNewDomain('')
                  setNewKeyName('')
                }}
                className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={createApiKey}
                disabled={!newDomain.trim() || loading}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {loading ? 'Creando...' : 'Crear API Key'}
              </button>
        </div>
      </div>
    </div>
  </div>

  {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Agregar Nueva API Key</h3>
            
            <div className="space-y-4">
              <div>
                <label htmlFor="domain" className="block text-sm font-medium text-gray-700">
                  Dominio
                </label>
                <div className="mt-1 flex rounded-md shadow-sm">
                  <span className="inline-flex items-center rounded-l-md border border-r-0 border-gray-300 bg-gray-50 px-3 text-gray-500 sm:text-sm">
                    https://
                  </span>
                  <input
                    type="text"
                    id="domain"
                    value={newDomain}
                    onChange={(e) => setNewDomain(e.target.value)}
                    className="block w-full min-w-0 flex-1 rounded-none rounded-r-md border-gray-300 focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                    placeholder="ejemplo.com"
                  />
                </div>
                <p className="mt-1 text-xs text-gray-500">
                  Ingresa solo el dominio (ej: midominio.com) sin http:// o https://
                </p>
              </div>
              <div>
                <label htmlFor="keyName" className="block text-sm font-medium text-gray-700">
                  Nombre (opcional)
                </label>
                <input
                  type="text"
                  id="keyName"
                  value={newKeyName}
                  onChange={(e) => setNewKeyName(e.target.value)}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                  placeholder="Mi tienda principal"
                />
                <p className="mt-1 text-xs text-gray-500">
                  Un nombre descriptivo para identificar esta clave
                </p>
              </div>
            </div>

            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => {
                  setShowAddModal(false)
                  setNewDomain('')
                  setNewKeyName('')
                }}
                className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={createApiKey}
                disabled={!newDomain.trim() || loading}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {loading ? 'Creando...' : 'Crear API Key'}
              </button>
          </div>
        </div>
      )}
    </div>
  )
}
