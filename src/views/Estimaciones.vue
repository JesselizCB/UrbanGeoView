<template>
  <div class="estimaciones-page">
    <div class="page-header">
      <div class="header-content">
        <h1>📊 Gestión de Estimaciones Catastrales</h1>
        <p>Registra y administra estimaciones de uso de suelo por lote catastral</p>
      </div>
    </div>

    <div class="page-content">
      <div class="estimaciones-grid">
        <!-- Formulario de Nueva Estimación -->
        <div class="form-section">
          <div class="form-card">
            <div class="card-header">
              <h2>➕ Nueva Estimación</h2>
              <p>Complete los campos según el uso de suelo del lote</p>
            </div>

            <form @submit.prevent="crearEstimacion" class="estimacion-form">
              <!-- Campos de la API exactos -->
              <div class="form-row">
                <div class="form-group">
                  <label for="num_viviendas">
                    <span class="field-icon">🏠</span>
                    N° Viviendas
                  </label>
                  <input
                    id="num_viviendas"
                    v-model.number="formData.num_viviendas"
                    type="number"
                    min="0"
                    placeholder="0"
                    class="form-input"
                  />
                </div>

                <div class="form-group">
                  <label for="num_comercios">
                    <span class="field-icon">🏪</span>
                    N° Comercios
                  </label>
                  <input
                    id="num_comercios"
                    v-model.number="formData.num_comercios"
                    type="number"
                    min="0"
                    placeholder="0"
                    class="form-input"
                  />
                </div>
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label for="num_industrias">
                    <span class="field-icon">🏭</span>
                    N° Industrias
                  </label>
                  <input
                    id="num_industrias"
                    v-model.number="formData.num_industrias"
                    type="number"
                    min="0"
                    placeholder="0"
                    class="form-input"
                  />
                </div>

                <div class="form-group">
                  <label for="num_educacion">
                    <span class="field-icon">🎓</span>
                    N° Centros de Educación
                  </label>
                  <input
                    id="num_educacion"
                    v-model.number="formData.num_educacion"
                    type="number"
                    min="0"
                    placeholder="0"
                    class="form-input"
                  />
                </div>
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label for="num_salud">
                    <span class="field-icon">🏥</span>
                    N° Centros de Salud
                  </label>
                  <input
                    id="num_salud"
                    v-model.number="formData.num_salud"
                    type="number"
                    min="0"
                    placeholder="0"
                    class="form-input"
                  />
                </div>

                <div class="form-group">
                  <label for="num_religion">
                    <span class="field-icon">⛪</span>
                    N° Espacios Religiosos
                  </label>
                  <input
                    id="num_religion"
                    v-model.number="formData.num_religion"
                    type="number"
                    min="0"
                    placeholder="0"
                    class="form-input"
                  />
                </div>
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label for="num_estacionamientos">
                    <span class="field-icon">🚗</span>
                    N° Estacionamientos
                  </label>
                  <input
                    id="num_estacionamientos"
                    v-model.number="formData.num_estacionamientos"
                    type="number"
                    min="0"
                    placeholder="0"
                    class="form-input"
                  />
                </div>

                <div class="form-group total-group">
                  <label>
                    <span class="field-icon">📊</span>
                    Total Usos
                  </label>
                  <div class="total-display">
                    {{ totalUsos }}
                  </div>
                </div>
              </div>

              <!-- Upload de imagen -->
              <div class="form-group full-width">
                <ImageUpload 
                  ref="imageUploadRef"
                  :auto-upload="false"
                  @image-uploaded="handleImageUpload"
                  @image-removed="handleImageRemove"
                />
              </div>

              <!-- Botones de acción -->
              <div class="form-actions">
                <button
                  type="button"
                  @click="limpiarFormulario"
                  class="btn-secondary"
                >
                  🗑️ Limpiar
                </button>
                <button
                  type="submit"
                  class="btn-primary"
                  :disabled="loading || totalUsos === 0"
                >
                  <span v-if="loading">⏳ Creando...</span>
                  <span v-else>💾 Crear Estimación</span>
                </button>
              </div>
            </form>
          </div>
        </div>

        <!-- Lista de Estimaciones -->
        <div class="list-section">
          <div class="list-card">
            <div class="card-header">
              <h2>📋 Estimaciones Registradas</h2>
              <button @click="cargarEstimaciones" class="btn-refresh" :disabled="loadingList">
                <span v-if="loadingList">⏳</span>
                <span v-else>🔄</span>
                Actualizar
              </button>
            </div>

            <div class="estimaciones-list">
              <div v-if="loadingList" class="loading-state">
                <div class="spinner"></div>
                <p>Cargando estimaciones...</p>
              </div>

              <div v-else-if="estimaciones.length === 0" class="empty-state">
                <span class="empty-icon">📄</span>
                <h3>No hay estimaciones registradas</h3>
                <p>Crea tu primera estimación usando el formulario</p>
              </div>

              <div v-else class="estimaciones-grid">
                <div 
                  v-for="estimacion in estimaciones" 
                  :key="estimacion.id"
                  class="estimacion-card"
                >
                  <div class="estimacion-header">
                    <div class="estimacion-id">
                      <strong>ID:</strong> {{ estimacion.id?.substring(0, 8) }}...
                    </div>
                    <div class="estimacion-date">
                      {{ formatDate(estimacion.fecha_creacion) }}
                    </div>
                  </div>

                  <div class="estimacion-data">
                    <div class="data-row">
                      <span>🏠 Viviendas:</span> <strong>{{ estimacion.num_viviendas }}</strong>
                    </div>
                    <div class="data-row">
                      <span>🏪 Comercios:</span> <strong>{{ estimacion.num_comercios }}</strong>
                    </div>
                    <div class="data-row">
                      <span>🏭 Industrias:</span> <strong>{{ estimacion.num_industrias }}</strong>
                    </div>
                    <div class="data-row">
                      <span>🎓 Educación:</span> <strong>{{ estimacion.num_educacion }}</strong>
                    </div>
                    <div class="data-row">
                      <span>🏥 Salud:</span> <strong>{{ estimacion.num_salud }}</strong>
                    </div>
                    <div class="data-row">
                      <span>⛪ Religión:</span> <strong>{{ estimacion.num_religion }}</strong>
                    </div>
                    <div class="data-row">
                      <span>🚗 Estacionamientos:</span> <strong>{{ estimacion.num_estacionamientos }}</strong>
                    </div>
                  </div>

                  <div class="estimacion-total">
                    <strong>Total: {{ calcularTotal(estimacion) }} usos</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Notificaciones -->
    <div v-if="notification" class="notification" :class="notification.type">
      <span>{{ notification.message }}</span>
      <button @click="clearNotification">✕</button>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import ImageUpload from '@/components/ImageUpload.vue'
import { useEstimacionesAPI } from '@/composables/useEstimacionesAPI'
import { useS3API } from '@/composables/useS3API'

// Composables
const { crearEstimacionAPI, listarEstimacionesAPI } = useEstimacionesAPI()
const { uploadFile } = useS3API()

// Referencias a componentes
const imageUploadRef = ref(null)

// Estado reactivo
const loading = ref(false)
const loadingList = ref(false)
const estimaciones = ref([])
const notification = ref(null)
const selectedImageUrl = ref(null)
const selectedImageData = ref(null)

// Datos del formulario (exactos según API)
const formData = reactive({
  num_viviendas: 0,
  num_comercios: 0,
  num_industrias: 0,
  num_educacion: 0,      // ← Exacto según API
  num_salud: 0,          // ← Exacto según API
  num_religion: 0,       // ← Exacto según API
  num_estacionamientos: 0
})

// Computed
const totalUsos = computed(() => {
  return formData.num_viviendas + 
         formData.num_comercios + 
         formData.num_industrias + 
         formData.num_educacion + 
         formData.num_salud + 
         formData.num_religion + 
         formData.num_estacionamientos
})

// Métodos
const crearEstimacion = async () => {
  loading.value = true

  try {
    // PASO 1: Crear estimación con datos del formulario (sin lote_id)
    
    const payload = { ...formData } // Solo enviar datos del formulario
    
    const result = await crearEstimacionAPI(payload)
    
    // Verificar si la estimación se creó exitosamente
    if (result.error) {
      throw new Error(`Error de API: ${result.error}`)
    }
    
    // Extraer lote_id de la respuesta de la API
    const loteId = result.data?.lote_id || result.lote_id || result.estimacion_id || result.data?.estimacion_id
    
    if (!loteId) {
      throw new Error('No se pudo obtener el lote_id de la respuesta de la API')
    }
    
    if (selectedImageData.value && selectedImageData.value.file && loteId) {
      
      try {
        // Subir imagen con el lote_id como identificador
        await subirImagenConlote_id(selectedImageData.value.file, loteId)
        showNotification('📷 Imagen subida exitosamente a S3', 'success')
      } catch (imageError) {
        showNotification('⚠️ Estimación creada, pero error al subir imagen', 'error')
        // No fallar si la imagen falla, la estimación ya está creada
      }
    } else {
      
      showNotification('⚠️ Estimación creada sin imagen', 'warning')
    }
    
    showNotification(`✅ Estimación creada exitosamente (ID: ${loteId ? String(loteId).substring(0, 8) + '...' : 'generado'})`, 'success')
    
    // Limpiar formulario y recargar lista
    limpiarFormulario()
    await cargarEstimaciones()
    
  } catch (error) {
    showNotification('❌ Error al crear la estimación. Intente nuevamente.', 'error')
  } finally {
    loading.value = false
  }
}

const cargarEstimaciones = async () => {
  loadingList.value = true

  try {
    const result = await listarEstimacionesAPI()
    
    if (result && result.estimaciones) {
      estimaciones.value = result.estimaciones
    } else {
      estimaciones.value = []
    }
    
  } catch (error) {
    showNotification('❌ Error al cargar las estimaciones', 'error')
    estimaciones.value = []
  } finally {
    loadingList.value = false
  }
}


// Función para subir imagen con lote_id específico usando composable
const subirImagenConlote_id = async (file, lote_id) => {
  if (!file) {
    throw new Error('No hay archivo para subir')
  }
  
  if (!lote_id) {
    throw new Error('lote_id es requerido para subir imagen')
  }


  try {
    // Usar el composable para el upload completo
    const result = await uploadFile(file, lote_id)
    return result
    
  } catch (error) {
    throw error
  }
}

const limpiarFormulario = () => {
  // Limpiar datos del formulario
  Object.keys(formData).forEach(key => {
    formData[key] = 0
  })
  
  // Limpiar estado de imagen
  selectedImageUrl.value = null
  selectedImageData.value = null
  
  // Limpiar componente ImageUpload si existe
  if (imageUploadRef.value && typeof imageUploadRef.value.removeImage === 'function') {
    imageUploadRef.value.removeImage()
  }
  
}

const handleImageUpload = (imageData) => {
  selectedImageUrl.value = imageData.url
  selectedImageData.value = {
    ...imageData,
    file: imageData.file || null // Guardamos referencia al archivo original
  }
  
  // Mostrar notificación visual para confirmar
  showNotification('📷 Imagen seleccionada - lista para subir con estimación', 'success')
}

const handleImageRemove = () => {
  selectedImageUrl.value = null
  selectedImageData.value = null
}

const showNotification = (message, type = 'info') => {
  notification.value = { message, type }
  setTimeout(() => {
    notification.value = null
  }, 5000)
}

const clearNotification = () => {
  notification.value = null
}

const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString('es-PE', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const calcularTotal = (estimacion) => {
  return estimacion.num_viviendas + 
         estimacion.num_comercios + 
         estimacion.num_industrias + 
         estimacion.num_educacion + 
         estimacion.num_salud + 
         estimacion.num_religion + 
         estimacion.num_estacionamientos
}

// Lifecycle
onMounted(() => {
  cargarEstimaciones()
})
</script>

<style lang="scss" scoped>
.estimaciones-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
}

.page-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 2rem 0;
  text-align: center;

  .header-content {
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 1rem;
    
    h1 {
      margin: 0;
      font-size: 2.5rem;
      font-weight: 700;
      margin-bottom: 0.5rem;
    }

    p {
      margin: 0;
      font-size: 1.125rem;
      opacity: 0.9;
    }
  }
}

.page-content {
  max-width: 1400px;
  margin: 0 auto;
  padding: 2rem 1rem;
}

.estimaciones-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;
  align-items: start;

  @media (max-width: 1024px) {
    grid-template-columns: 1fr;
  }
}

.form-card, .list-card {
  background: white;
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.card-header {
  background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
  padding: 1.5rem;
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  justify-content: space-between;
  align-items: center;

  h2 {
    margin: 0;
    color: #1e293b;
    font-size: 1.25rem;
    font-weight: 600;
  }

  p {
    margin: 0.5rem 0 0 0;
    color: #64748b;
    font-size: 0.875rem;
  }
}

.btn-refresh {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background: #3b82f6;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.875rem;
  transition: background-color 0.2s;

  &:hover:not(:disabled) {
    background: #2563eb;
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
}

.estimacion-form {
  padding: 2rem;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
  margin-bottom: 1.5rem;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 1rem;
  }
}

.form-group {
  &.full-width {
    grid-column: 1 / -1;
  }

  &.total-group {
    .total-display {
      display: flex;
      align-items: center;
      justify-content: center;
      height: 2.75rem;
      background: linear-gradient(135deg, #10b981 0%, #059669 100%);
      color: white;
      border-radius: 6px;
      font-size: 1.25rem;
      font-weight: 700;
    }
  }

  label {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-bottom: 0.5rem;
    font-weight: 600;
    color: #374151;
    font-size: 0.875rem;

    .field-icon {
      font-size: 1rem;
    }
  }

  .form-input {
    width: 100%;
    padding: 0.75rem;
    border: 2px solid #e5e7eb;
    border-radius: 6px;
    font-size: 0.875rem;
    transition: border-color 0.2s;
    box-sizing: border-box;

    &:focus {
      outline: none;
      border-color: #3b82f6;
    }
  }
}

.form-actions {
  display: flex;
  gap: 1rem;
  margin-top: 2rem;
  padding-top: 1.5rem;
  border-top: 1px solid #e5e7eb;

  button {
    flex: 1;
    padding: 0.75rem 1rem;
    border: none;
    border-radius: 6px;
    font-weight: 600;
    font-size: 0.875rem;
    cursor: pointer;
    transition: all 0.2s;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
  }

  .btn-secondary {
    background: #f3f4f6;
    color: #374151;

    &:hover:not(:disabled) {
      background: #e5e7eb;
    }
  }

  .btn-primary {
    background: linear-gradient(135deg, #10b981 0%, #059669 100%);
    color: white;

    &:hover:not(:disabled) {
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
    }
  }
}

.estimaciones-list {
  padding: 1.5rem;
}

.loading-state, .empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem;
  text-align: center;
  color: #64748b;

  .spinner {
    width: 40px;
    height: 40px;
    border: 4px solid #e5e7eb;
    border-top: 4px solid #3b82f6;
    border-radius: 50%;
    animation: spin 1s linear infinite;
    margin-bottom: 1rem;
  }

  .empty-icon {
    font-size: 3rem;
    margin-bottom: 1rem;
  }

  h3 {
    margin: 0 0 0.5rem 0;
    color: #374151;
  }

  p {
    margin: 0;
    font-size: 0.875rem;
  }
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.estimaciones-grid {
  display: grid;
  gap: 1rem;
}

.estimacion-card {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 1rem;
  transition: all 0.2s;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  }
}

.estimacion-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.75rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid #e2e8f0;

  .estimacion-id {
    font-size: 0.8rem;
    color: #6b7280;
    font-family: monospace;
  }

  .estimacion-date {
    font-size: 0.75rem;
    color: #9ca3af;
  }
}

.estimacion-data {
  .data-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin: 0.25rem 0;
    font-size: 0.8rem;
    color: #374151;
  }
}

.estimacion-total {
  margin-top: 0.75rem;
  padding-top: 0.5rem;
  border-top: 1px solid #e2e8f0;
  text-align: center;
  color: #059669;
  font-size: 0.9rem;
}

.notification {
  position: fixed;
  top: 1rem;
  right: 1rem;
  padding: 1rem 1.5rem;
  border-radius: 8px;
  color: white;
  display: flex;
  align-items: center;
  gap: 1rem;
  z-index: 1000;
  animation: slideIn 0.3s ease-out;

  &.success {
    background: #10b981;
  }

  &.error {
    background: #ef4444;
  }

  &.info {
    background: #3b82f6;
  }

  button {
    background: transparent;
    border: none;
    color: white;
    cursor: pointer;
    font-size: 1.2rem;
  }
}

@keyframes slideIn {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}
</style>