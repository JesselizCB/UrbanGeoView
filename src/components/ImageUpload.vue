<template>
  <div class="image-upload">
    <div class="upload-header">
      <label class="upload-label">
        <span class="field-icon">📷</span>
        Foto del Lote (Opcional)
      </label>
      <span class="upload-info">JPG, PNG hasta 5MB</span>
    </div>

    <!-- Estado: Sin imagen -->
    <div v-if="!selectedFile && !uploading" class="upload-zone" @click="triggerFileInput">
      <input 
        ref="fileInput" 
        type="file" 
        accept="image/jpeg,image/jpg,image/png" 
        @change="handleFileSelect" 
        style="display: none;"
      >
      
      <div class="upload-content">
        <div class="upload-icon">
          <svg width="48" height="48" fill="currentColor" viewBox="0 0 24 24">
            <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/>
          </svg>
        </div>
        <p class="upload-text">Haz clic para subir imagen</p>
        <p class="upload-subtext">o arrastra y suelta aquí</p>
      </div>
    </div>

    <!-- Estado: Subiendo -->
    <div v-if="uploading" class="upload-zone uploading">
      <div class="upload-content">
        <div class="upload-spinner"></div>
        <p class="upload-text">Subiendo a S3...</p>
        <div class="progress-bar">
          <div class="progress-fill" :style="{ width: uploadProgress + '%' }"></div>
        </div>
        <p class="upload-subtext">{{ uploadProgress }}% completado</p>
      </div>
    </div>

    <!-- Estado: Imagen subida -->
    <div v-if="selectedFile && !uploading" class="upload-zone uploaded">
      <div class="image-preview">
        <img :src="previewUrl" :alt="selectedFile.name" class="preview-image">
        <div class="image-overlay">
          <div class="image-info">
            <p class="file-name">{{ selectedFile.name }}</p>
            <p class="file-size">{{ formatFileSize(selectedFile.size) }}</p>
            <!-- <p class="upload-status">
              <span class="status-icon">✅</span>
              Subido a S3
            </p> -->
          </div>
          <button @click="removeImage" class="remove-btn" title="Eliminar imagen">
            🗑️
          </button>
        </div>
      </div>
    </div>

    <!-- Mensajes de error -->
    <div v-if="error" class="error-message">
      <span class="error-icon">⚠️</span>
      {{ error }}
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useS3API } from '@/composables/useS3API'

// Props
const props = defineProps({
  autoUpload: {
    type: Boolean,
    default: true
  }
})

// Composable S3
const { uploadFile, loading: s3Loading, error: s3Error } = useS3API()

// Emits
const emits = defineEmits(['image-uploaded', 'image-removed'])

// Estado reactivo
const fileInput = ref(null)
const selectedFile = ref(null)
const previewUrl = ref(null)
const uploading = ref(false)
const uploadProgress = ref(0)
const error = ref(null)

// Configuración
const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5MB
const ACCEPTED_TYPES = ['image/jpeg', 'image/jpg', 'image/png']

// Métodos
const triggerFileInput = () => {
  if (fileInput.value) {
    fileInput.value.click()
  }
}

const handleFileSelect = (event) => {
  const file = event.target.files[0]
  if (file) {
    validateAndUploadFile(file)
  }
}

const validateAndUploadFile = (file) => {
  error.value = null

  // Validar tipo de archivo
  if (!ACCEPTED_TYPES.includes(file.type)) {
    error.value = 'Tipo de archivo no permitido. Solo JPG, JPEG y PNG.'
    return
  }

  // Validar tamaño
  if (file.size > MAX_FILE_SIZE) {
    error.value = 'El archivo es muy grande. Máximo 5MB permitido.'
    return
  }

  selectedFile.value = file
  
  // Solo subir automáticamente si autoUpload está habilitado
  if (props.autoUpload) {
    // Crear preview
    const reader = new FileReader()
    reader.onload = (e) => {
      previewUrl.value = e.target.result
    }
    reader.readAsDataURL(file)
    
    uploadToS3(file)
  } else {
    // Modo preview only - crear preview y emitir evento
    const reader = new FileReader()
    reader.onload = (e) => {
      previewUrl.value = e.target.result
      
      // Emitir evento después de que el preview esté listo
      const previewData = {
        file,
        url: previewUrl.value,
        originalName: file.name,
        size: file.size,
        mimeType: file.type,
        isPreviewOnly: true
      }
      emits('image-uploaded', previewData)
    }
    reader.readAsDataURL(file)
  }
}

const uploadToS3 = async (file) => {
  uploading.value = true
  uploadProgress.value = 0
  error.value = null

  try {
    // Generar ID único para este archivo 
    const fileId = `EST_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    
    
    // Simular progreso mientras sube
    const progressInterval = setInterval(() => {
      if (uploadProgress.value < 90) {
        uploadProgress.value += Math.random() * 10
      }
    }, 200)

    // Usar el composable para el upload completo
    const result = await uploadFile(file, fileId)
    
    clearInterval(progressInterval)
    uploadProgress.value = 100
    
    emits('image-uploaded', result)
    
  } catch (uploadError) {
    
    // Manejar diferentes tipos de errores
    if (uploadError.message.includes('CORS')) {
      error.value = 'Error de CORS: El servidor S3 no permite peticiones desde este origen'
    } else if (uploadError.message.includes('conectividad') || uploadError.message.includes('network')) {
      await handleUploadFallback(file, fileId)
    } else {
    }
  } finally {
    uploading.value = false
  }
}

const handleUploadFallback = async (file, fileId) => {
  try {
    
    // Simular upload como fallback
    uploadProgress.value = 50
    await new Promise(resolve => setTimeout(resolve, 1000))
    uploadProgress.value = 100
    
    const fallbackResponse = {
      id: fileId,
      key: `upload_tmp/${fileId}/${file.name}`,
      url: `/s3-api/objects?id=${fileId}&with_download=1`,
      originalName: file.name,
      size: file.size,
      mimeType: file.type,
      etag: `fallback_${Date.now()}`,
      uploadedAt: new Date().toISOString(),
      isReal: false,
      error: 'Servidor S3 no disponible - usando simulación'
    }
    
    emits('image-uploaded', fallbackResponse)
    
  } catch (fallbackError) {
    error.value = 'Error crítico: No se pudo procesar la imagen'
    console.error('❌ Error en fallback:', fallbackError)
  }
}

const removeImage = () => {
  selectedFile.value = null
  previewUrl.value = null
  error.value = null
  uploadProgress.value = 0
  
  // Limpiar input file
  if (fileInput.value) {
    fileInput.value.value = ''
  }

  emits('image-removed')
  
}

const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i]
}

// Exponer funciones para uso del componente padre
defineExpose({
  removeImage
})
</script>

<style lang="scss" scoped>
.image-upload {
  width: 100%;
}

.upload-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.75rem;

  .upload-label {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-weight: 600;
    color: #374151;
    font-size: 0.875rem;

    .field-icon {
      font-size: 1rem;
    }
  }

  .upload-info {
    font-size: 0.75rem;
    color: #6b7280;
  }
}

.upload-zone {
  border: 2px dashed #d1d5db;
  border-radius: 8px;
  background: #f9fafb;
  cursor: pointer;
  transition: all 0.2s;
  position: relative;
  overflow: hidden;

  &:not(.uploaded):not(.uploading):hover {
    border-color: #3b82f6;
    background: #eff6ff;
  }

  &.uploading {
    border-color: #f59e0b;
    background: #fffbeb;
    cursor: not-allowed;
  }

  &.uploaded {
    border-color: #10b981;
    background: #ecfdf5;
    cursor: default;
  }

  .upload-content {
    padding: 2rem;
    text-align: center;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.5rem;

    .upload-icon {
      color: #6b7280;
      margin-bottom: 0.5rem;
      
      svg {
        display: block;
      }
    }

    .upload-text {
      margin: 0;
      font-weight: 500;
      color: #374151;
      font-size: 0.875rem;
    }

    .upload-subtext {
      margin: 0;
      color: #6b7280;
      font-size: 0.75rem;
    }
  }
}

.upload-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid #f3f4f6;
  border-top: 3px solid #f59e0b;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 0.5rem;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.progress-bar {
  width: 100%;
  max-width: 200px;
  height: 6px;
  background: #e5e7eb;
  border-radius: 3px;
  overflow: hidden;
  margin: 0.5rem 0;

  .progress-fill {
    height: 100%;
    background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
    transition: width 0.3s ease;
  }
}

.image-preview {
  position: relative;
  width: 100%;
  height: 200px;

  .preview-image {
    width: 100%;
    height: 100%;
    object-fit: cover;
    border-radius: 6px;
  }

  .image-overlay {
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    background: linear-gradient(transparent, rgba(0, 0, 0, 0.8));
    padding: 1rem;
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
  }

  .image-info {
    flex: 1;

    .file-name {
      margin: 0;
      color: white;
      font-size: 0.875rem;
      font-weight: 500;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 200px;
    }

    .file-size {
      margin: 0.25rem 0 0 0;
      color: #d1d5db;
      font-size: 0.75rem;
    }

    .upload-status {
      margin: 0.25rem 0 0 0;
      color: #10b981;
      font-size: 0.75rem;
      font-weight: 500;
      display: flex;
      align-items: center;
      gap: 0.25rem;

      .status-icon {
        font-size: 0.875rem;
      }
    }
  }

  .remove-btn {
    background: rgba(239, 68, 68, 0.9);
    border: none;
    color: white;
    width: 36px;
    height: 36px;
    border-radius: 50%;
    cursor: pointer;
    font-size: 0.875rem;
    transition: all 0.2s;
    display: flex;
    align-items: center;
    justify-content: center;

    &:hover {
      background: #dc2626;
      transform: scale(1.05);
    }
  }
}

.error-message {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem;
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 6px;
  margin-top: 0.75rem;
  color: #dc2626;
  font-size: 0.875rem;

  .error-icon {
    font-size: 1rem;
    flex-shrink: 0;
  }
}

@media (max-width: 768px) {
  .upload-zone .upload-content {
    padding: 1.5rem;
  }

  .image-preview {
    height: 150px;
  }

  .image-overlay {
    padding: 0.75rem;
  }
}
</style>