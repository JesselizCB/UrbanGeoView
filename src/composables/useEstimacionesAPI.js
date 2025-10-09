import { ref } from 'vue'

// Base URL de la API AWS Lambda
const API_BASE_URL = import.meta.env.VITE_ESTIMACIONES_API_URL || 'https://4i43zg338h.execute-api.us-east-1.amazonaws.com/dev/estimaciones'
const USE_SIMULATION = import.meta.env.VITE_USE_ESTIMACIONES_SIMULATION === 'true'


// Headers comunes para las peticiones
const getHeaders = () => ({
  'Content-Type': 'application/json',
  'Accept': 'application/json'
})

export function useEstimacionesAPI() {
  const loading = ref(false)
  const error = ref(null)

  const handleResponse = async (response) => {
    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(`HTTP ${response.status}: ${errorText}`)
    }
    
    const contentType = response.headers.get('content-type')
    if (contentType && contentType.includes('application/json')) {
      const jsonResponse = await response.json()
      if (jsonResponse.statusCode && jsonResponse.body) {
        try {
          const parsedBody = JSON.parse(jsonResponse.body)
          return parsedBody
        } catch (e) {
          return jsonResponse.body
        }
      }
      
      return jsonResponse
    }
    
    return await response.text()
  }

  // Función auxiliar para logging
  const logRequest = (method, url, data = null) => {
    if (data) {
      console.log('📦 Payload:', data)
    }
  }



  // Funciones de simulación
  const simulateCreateEstimacion = async (estimacionData) => {
    await new Promise(resolve => setTimeout(resolve, 1000)) // Simular delay
    return {
      message: "Estimación creada exitosamente (simulación)",
      estimacion_id: `sim_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      fecha_creacion: new Date().toISOString(),
      fecha_modificacion: new Date().toISOString(),
      isSimulation: true
    }
  }



  // 1. CREAR ESTIMACIÓN
  const crearEstimacionAPI = async (estimacionData) => {
    if (USE_SIMULATION) {
      return await simulateCreateEstimacion(estimacionData)
    }

    const url = `${API_BASE_URL}/crear`
    
    try {
      logRequest('POST', url, estimacionData)
      
      const response = await fetch(url, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(estimacionData)
      })
      
      const result = await handleResponse(response)
      logResponse('POST', url, result)
      
      return result
      
    } catch (err) {
      return await simulateCreateEstimacion(estimacionData)
    }
  }

  // 2. LISTAR ESTIMACIONES
const listarEstimacionesAPI = async () => {
  const url = `${API_BASE_URL}/listar`
  
  try {
    console.log('🚀 GET', url)
    
    const response = await fetch(url, {
      method: 'GET',
      headers: getHeaders()
    })
    const result = await handleResponse(response)
    if (!result.estimaciones || !Array.isArray(result.estimaciones)) {
      return { estimaciones: [], num_reg: 0 }
    }
    return result
    
  } catch (err) {
    console.error('❌ Error en listarEstimacionesAPI:', err)
    throw err
  }
}
  // 3. BUSCAR ESTIMACIÓN POR ID
  const buscarEstimacionAPI = async (estimacionId) => {
    const url = `${API_BASE_URL}/buscar`
    
    try {
      const payload = { estimacion_id: estimacionId }
      logRequest('POST', url, payload)
      
      const response = await fetch(url, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(payload)
      })
      
      const result = await handleResponse(response)
      logResponse('POST', url, result)
      
      return result
      
    } catch (err) {
      throw new Error(`Error al buscar estimación: ${err.message}`)
    }
  }

  // 4. MODIFICAR ESTIMACIÓN
  const modificarEstimacionAPI = async (estimacionId, nuevosData) => {
    const url = `${API_BASE_URL}/modificar`
    
    try {
      const payload = {
        estimacion_id: estimacionId,
        ...nuevosData
      }
      
      logRequest('POST', url, payload)
      
      const response = await fetch(url, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(payload)
      })
      
      const result = await handleResponse(response)
      logResponse('POST', url, result)
      
      return result
      
    } catch (err) {
      throw new Error(`Error al modificar estimación: ${err.message}`)
    }
  }

  const eliminarEstimacionAPI = async (estimacionId) => {
    const url = `${API_BASE_URL}/eliminar`
    
    try {
      const payload = { estimacion_id: estimacionId }
      logRequest('POST', url, payload)
      
      const response = await fetch(url, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(payload)
      })
      
      const result = await handleResponse(response)
      logResponse('POST', url, result)
      
      return result
      
    } catch (err) {
      throw new Error(`Error al eliminar estimación: ${err.message}`)
    }
  }

  // 6. TEST DE CONECTIVIDAD
  const testConectividadAPI = async () => {
    try {
      const result = await listarEstimacionesAPI()
      return {
        success: true,
        message: 'API conectada correctamente',
        data: result
      }
      
    } catch (err) {
      return {
        success: false,
        message: `Error de conectividad: ${err.message}`,
        error: err
      }
    }
  }

  return {
    loading,
    error,
    
    // Funciones de API
    crearEstimacionAPI,
    listarEstimacionesAPI,
    buscarEstimacionAPI,
    modificarEstimacionAPI,
    eliminarEstimacionAPI,
    testConectividadAPI,
    
    // Utilidades
    API_BASE_URL
  }
}