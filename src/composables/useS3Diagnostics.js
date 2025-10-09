// Utilidad para diagnosticar problemas de conectividad S3
export function useS3Diagnostics() {
  
  const testDirectConnection = async () => {
    const url = 'http://44.209.118.22:8080/presign'
    
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: 'test', name: 'test.jpg', type: 'image/jpeg' })
      })
      
      return { success: true, status: response.status }
      
    } catch (error) {
      return { success: false, error: error.message }
    }
  }
  
  const testProxyConnection = async () => {
    const url = '/s3-api/presign'
    
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: 'test', name: 'test.jpg', type: 'image/jpeg' })
      })
      
      const data = await response.json()
      return { success: true, status: response.status, data }
      
    } catch (error) {
      return { success: false, error: error.message }
    }
  }
  
  const runDiagnostics = async () => {
    const directResult = await testDirectConnection()
    const proxyResult = await testProxyConnection()
    return { direct: directResult, proxy: proxyResult }
  }
  
  return {
    testDirectConnection,
    testProxyConnection, 
    runDiagnostics
  }
}