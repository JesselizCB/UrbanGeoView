import { ref } from 'vue'

// Base URL de la API S3 AWS Lambda
const S3_API_BASE_URL = import.meta.env.VITE_S3_API_URL || 'https://YOUR-S3-API-GATEWAY-URL.execute-api.us-east-1.amazonaws.com/dev/s3'
const USE_SIMULATION = import.meta.env.VITE_USE_S3_SIMULATION === 'true'
const USE_PROXY = import.meta.env.VITE_USE_PROXY === 'true'
const IS_DEVELOPMENT = import.meta.env.DEV


// Headers comunes para las peticiones
const getHeaders = () => ({
  'Content-Type': 'application/json',
  'Accept': 'application/json'
})

export function useS3API() {
  const loading = ref(false)
  const error = ref(null)

  // Configuración dinámica de URL base
  const getS3BaseURL = () => {
    if (IS_DEVELOPMENT && USE_PROXY) {
      return '/s3-api' // Desarrollo con proxy para evitar CORS
    }
    return S3_API_BASE_URL
  }

  // Función auxiliar para manejar respuestas de la API
  const handleResponse = async (response) => {
    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(`HTTP ${response.status}: ${errorText}`)
    }
    
    const contentType = response.headers.get('content-type')
    if (contentType && contentType.includes('application/json')) {
      const jsonResponse = await response.json()
      
      // Manejar formato específico de AWS Lambda: {"statusCode": 200, "body": "..."}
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
      console.log('📦 S3 Payload:', data)
    }
  }

  const logResponse = (method, url, response) => {
    console.log(`✅ S3 ${method} ${url} - Respuesta:`, response)
  }

  // Funciones de simulación S3
  const simulatePresign = async (fileData) => {
    await new Promise(resolve => setTimeout(resolve, 500))
    
    return {
      url: `https://s3.amazonaws.com/urbangeoview-bucket/upload_tmp/${fileData.id}/${fileData.name}?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIA...`,
      key: `upload_tmp/${fileData.id}/${fileData.name}`,
      fields: {},
      isSimulation: true
    }
  }

  const simulateConfirm = async (confirmData) => {
    await new Promise(resolve => setTimeout(resolve, 300))
    
    return {
      message: "Upload confirmado exitosamente (simulación)",
      size: Math.floor(Math.random() * 1000000) + 100000,
      etag: `sim_${Date.now()}`,
      key: confirmData.key,
      isSimulation: true
    }
  }

  const simulateList = async (folderId) => {
    await new Promise(resolve => setTimeout(resolve, 400))
    
    return {
      objects: [
        {
          key: `upload_tmp/${folderId}/example1.jpg`,
          size: 245760,
          last_modified: new Date(Date.now() - 24*60*60*1000).toISOString(),
          etag: "sim_etag_1"
        },
        {
          key: `upload_tmp/${folderId}/example2.png`,
          size: 189440,
          last_modified: new Date(Date.now() - 2*24*60*60*1000).toISOString(),
          etag: "sim_etag_2"
        }
      ],
      isSimulation: true
    }
  }

  // 1. PRESIGN - Obtener URL firmada para upload
  const presignUpload = async (fileData) => {
    if (USE_SIMULATION) {
      return await simulatePresign(fileData)
    }

    const url = `${getS3BaseURL()}/presign`
    
    try {
      const payload = {
        id: String(fileData.id), // Convertir a string como en Postman
        name: fileData.name,
        type: fileData.type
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
      console.error('❌ Error en presignUpload:', err)
      throw err // No usar fallback automático para debug
    }
  }

  // 2. CONFIRM - Confirmar upload completado
  const confirmUpload = async (confirmData) => {
    if (USE_SIMULATION) {
      return await simulateConfirm(confirmData)
    }

    const url = `${getS3BaseURL()}/confirm`
    
    try {
      logRequest('POST', url, confirmData)
      
      const response = await fetch(url, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({
          id: confirmData.id,
          key: confirmData.key,
          original_name: confirmData.original_name,
          etag: confirmData.etag || ''
        })
      })
      
      const result = await handleResponse(response)
      logResponse('POST', url, result)
      
      return result
      
    } catch (err) {
      console.error('❌ Error en confirmUpload:', err)
      throw err // No usar fallback automático para debug
    }
  }

  // 3. LIST - Listar objetos en un directorio/carpeta
  const listObjects = async (folderId) => {
    if (USE_SIMULATION) {
      return await simulateList(folderId)
    }

    const url = `${getS3BaseURL()}/list`
    
    try {
      const payload = { folder_id: folderId }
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
      return await simulateList(folderId)
    }
  }

  // 4. GET DOWNLOAD URL - Obtener URL de descarga
  const getDownloadUrl = (objectId) => {
    const baseUrl = getS3BaseURL()
    return `${baseUrl}/objects?id=${objectId}&with_download=1`
  }

  // 5. DELETE - Eliminar objeto
  const deleteObject = async (objectKey) => {
    const url = `${getS3BaseURL()}/delete`
    
    try {
      const payload = { key: objectKey }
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
      console.error('❌ Error en deleteObject:', err)
      throw new Error(`Error al eliminar objeto: ${err.message}`)
    }
  }

  // 6. UPLOAD DIRECTO - Función alternativa que sube directo al servidor (evita CORS)
  const uploadFileDirect = async (file, objectId) => {
    loading.value = true
    error.value = null
    
    try {
      
      const url = `${getS3BaseURL()}/upload`
      const formData = new FormData()
      formData.append('file', file)
      formData.append('id', String(objectId))
      formData.append('original_name', file.name)
      
      logRequest('POST', url, { fileName: file.name, objectId })
      
      const response = await fetch(url, {
        method: 'POST',
        body: formData // No incluir Content-Type, fetch lo establece automáticamente para FormData
      })
      
      const result = await handleResponse(response)
      logResponse('POST', url, result)
      
      loading.value = false
      return result
      
    } catch (err) {
      console.error('❌ Error en uploadFileDirect:', err)
      loading.value = false
      error.value = err.message
      throw err
    }
  }

  // 7. UPLOAD COMPLETO - Función helper que maneja todo el flujo (con fallback a upload directo)
  const uploadFile = async (file, objectId) => {
    loading.value = true
    error.value = null
    
    try {
      
      // Paso 1: Presign
      const presignData = await presignUpload({
        id: objectId,
        name: file.name,
        type: file.type
      })
      
      // Paso 2: Upload directo a S3 (solo si no es simulación)
      let uploadResult = null
      
      if (!presignData.isSimulation) {
        
        try {
          const uploadResponse = await fetch(presignData.url, {
            method: 'PUT',
            headers: {
              'Content-Type': file.type
            },
            body: file
          })
          
          if (!uploadResponse.ok) {
            throw new Error(`Error en upload S3: ${uploadResponse.status}`)
          }
          
          // Obtener ETag de la respuesta
          const etag = uploadResponse.headers.get('ETag')?.replace(/"/g, '') || ''
          uploadResult = { etag }
        } catch (corsError) {
          // Si falla por CORS, intentar upload directo
          if (corsError.message.includes('CORS') || corsError.message.includes('Failed to fetch')) {
            return await uploadFileDirect(file, objectId)
          }
          throw corsError
        }
      }
      
      // Paso 3: Confirm con ETag
      const confirmResult = await confirmUpload({
        id: objectId,
        key: presignData.key,
        original_name: file.name,
        etag: uploadResult?.etag || ''
      })
      
      // Construir respuesta final
      const finalResult = {
        id: objectId,
        key: presignData.key,
        url: getDownloadUrl(objectId),
        originalName: file.name,
        size: confirmResult.size || file.size,
        mimeType: file.type,
        etag: confirmResult.etag || uploadResult?.etag || '',
        uploadedAt: new Date().toISOString(),
        isReal: !confirmResult.isSimulation
      }
      
      return finalResult
      
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  // 7. TEST DE CONECTIVIDAD
  const testConnectivity = async () => {
    try {
      
      // Intentar un presign simple para testear
      const testResult = await presignUpload({
        id: 'test_connection',
        name: 'test.jpg',
        type: 'image/jpeg'
      })
      
      return {
        success: true,
        message: 'S3 API conectada correctamente',
        data: testResult,
        isSimulation: testResult.isSimulation || false
      }
      
    } catch (err) {
      console.error('❌ Error de conectividad S3 API:', err)
      return {
        success: false,
        message: `Error de conectividad S3: ${err.message}`,
        error: err
      }
    }
  }

  return {
    // Estado reactivo
    loading,
    error,
    
    // Funciones principales de S3
    presignUpload,
    confirmUpload,
    listObjects,
    deleteObject,
    uploadFile,
    uploadFileDirect,
    
    // Utilidades
    getDownloadUrl,
    testConnectivity,
    getS3BaseURL,
    
    // Configuración
    S3_API_BASE_URL: S3_API_BASE_URL
  }
}