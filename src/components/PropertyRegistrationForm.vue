<template>
  <div class="registration-form">
    <div class="form-header">
      <h3>📋 Registro Catastral</h3>
      <button 
        class="close-btn"
        @click="$emit('close')"
        title="Cerrar formulario"
      >
        ✕
      </button>
    </div>

    <div class="form-content">
      <!-- Información del lote seleccionado -->
      <div v-if="selectedProperty" class="selected-property-info" :class="{ 'new-area': selectedProperty.es_area_nueva }">
        <h4 v-if="selectedProperty.es_area_nueva">� Nueva Área para Registro</h4>
        <h4 v-else>�🏠 Lote Seleccionado</h4>
        <div class="property-basic-info">
          <p><strong>Código:</strong> {{ selectedProperty.codigo_catastral }}</p>
          <p v-if="selectedProperty.es_area_nueva"><strong>Coordenadas:</strong> {{ selectedProperty.lat?.toFixed(6) }}, {{ selectedProperty.lng?.toFixed(6) }}</p>
          <p v-else><strong>Dirección:</strong> {{ selectedProperty.direccion }}</p>
          <p><strong>Área estimada:</strong> {{ selectedProperty.area_terreno }} m²</p>
          <p v-if="selectedProperty.es_area_nueva" class="new-area-note">
            ✨ Esta es un área nueva. Complete el formulario para crear el registro catastral.
          </p>
        </div>
      </div>

      <div v-else class="no-selection">
        <div class="selection-prompt">
          <span class="icon">🗺️</span>
          <p><strong>Paso 1:</strong> Click en "📍 Seleccionar Área" en las herramientas del mapa</p>
          <p><strong>Paso 2:</strong> Click en cualquier punto del mapa para crear un registro</p>
        </div>
      </div>

      <!-- Formulario de registro -->
      <form @submit.prevent="handleSubmit" class="cadastral-form">
        <div class="section-title">
          <h4>📊 Cuadro a nivel de Lote Catastral</h4>
        </div>

        <div class="form-group">
          <label for="viviendas">
            <span class="field-icon">🏠</span>
            N° Viviendas
          </label>
          <input
            id="viviendas"
            v-model.number="formData.num_viviendas"
            type="number"
            min="0"
            placeholder="0"
            class="form-input"
          />
        </div>

        <div class="form-group">
          <label for="comercios">
            <span class="field-icon">🏪</span>
            N° Comercios
          </label>
          <input
            id="comercios"
            v-model.number="formData.num_comercios"
            type="number"
            min="0"
            placeholder="0"
            class="form-input"
          />
        </div>

        <div class="form-group">
          <label for="industrias">
            <span class="field-icon">🏭</span>
            N° Industrias
          </label>
          <input
            id="industrias"
            v-model.number="formData.num_industrias"
            type="number"
            min="0"
            placeholder="0"
            class="form-input"
          />
        </div>

        <div class="form-group">
          <label for="centros_educacion">
            <span class="field-icon">🎓</span>
            N° Centros de Educación
          </label>
          <input
            id="centros_educacion"
            v-model.number="formData.num_centros_educacion"
            type="number"
            min="0"
            placeholder="0"
            class="form-input"
          />
        </div>

        <div class="form-group">
          <label for="centros_salud">
            <span class="field-icon">🏥</span>
            N° Centro de Salud
          </label>
          <input
            id="centros_salud"
            v-model.number="formData.num_centros_salud"
            type="number"
            min="0"
            placeholder="0"
            class="form-input"
          />
        </div>

        <div class="form-group">
          <label for="espacios_religiosos">
            <span class="field-icon">⛪</span>
            N° Espacios Religiosos
          </label>
          <input
            id="espacios_religiosos"
            v-model.number="formData.num_espacios_religiosos"
            type="number"
            min="0"
            placeholder="0"
            class="form-input"
          />
        </div>

        <div class="form-group">
          <label for="estacionamientos">
            <span class="field-icon">🚗</span>
            N° Estacionamientos
          </label>
          <input
            id="estacionamientos"
            v-model.number="formData.num_estacionamientos"
            type="number"
            min="0"
            placeholder="0"
            class="form-input"
          />
        </div>

        <!-- Campos adicionales opcionales -->
        <div class="section-title">
          <h4>📝 Información Adicional</h4>
        </div>

        <div class="form-group">
          <label for="observaciones">
            <span class="field-icon">📋</span>
            Observaciones
          </label>
          <textarea
            id="observaciones"
            v-model="formData.observaciones"
            placeholder="Información adicional relevante..."
            class="form-textarea"
            rows="3"
          ></textarea>
        </div>

        <div class="form-group">
          <label for="fecha_registro">
            <span class="field-icon">📅</span>
            Fecha de Registro
          </label>
          <input
            id="fecha_registro"
            v-model="formData.fecha_registro"
            type="date"
            class="form-input"
          />
        </div>

        <!-- Sección de archivos adjuntos -->
        <div class="section-title">
          <h4>📷 Archivos Adjuntos</h4>
        </div>

        <div class="form-group">
          <label for="foto_lote">
            <span class="field-icon">📸</span>
            Foto del Lote
          </label>
          <div class="file-input-container">
            <input
              id="foto_lote"
              ref="fileInput"
              type="file"
              accept="image/*"
              @change="handleFileSelect"
              class="file-input"
              style="display: none;"
            />
            <button
              type="button"
              @click="triggerFileInput"
              class="btn-file"
              :class="{ 'has-file': selectedFile }"
            >
              <span class="file-icon">📷</span>
              <span v-if="!selectedFile">Seleccionar Foto</span>
              <span v-else>{{ selectedFile.name }}</span>
            </button>
            <button
              v-if="selectedFile"
              type="button"
              @click="removeFile"
              class="btn-remove-file"
              title="Quitar foto"
            >
              ✕
            </button>
          </div>
          <div v-if="selectedFile" class="file-preview">
            <img :src="filePreview" alt="Vista previa" class="preview-image" />
            <div class="file-info">
              <p class="file-name">{{ selectedFile.name }}</p>
              <p class="file-size">{{ formatFileSize(selectedFile.size) }}</p>
            </div>
          </div>
        </div>

        <!-- Botones de acción -->
        <div class="form-actions">
          <button
            type="button"
            @click="clearForm"
            class="btn-secondary"
          >
            🗑️ Limpiar
          </button>
          <button
            type="submit"
            class="btn-primary"
            :disabled="!selectedProperty || loading"
          >
            <span v-if="loading">⏳ Guardando...</span>
            <span v-else>💾 Guardar Registro</span>
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script>
import { ref, reactive, computed, watch } from 'vue'

export default {
  name: 'PropertyRegistrationForm',
  props: {
    selectedProperty: {
      type: Object,
      default: null
    },
    visible: {
      type: Boolean,
      default: false
    }
  },
  emits: ['close', 'submit', 'registrationCompleted'],
  setup(props, { emit }) {
    const loading = ref(false)
    const fileInput = ref(null)
    const selectedFile = ref(null)
    const filePreview = ref(null)
    
    // Datos del formulario
    const formData = reactive({
      num_viviendas: 0,
      num_comercios: 0,
      num_industrias: 0,
      num_centros_educacion: 0,
      num_centros_salud: 0,
      num_espacios_religiosos: 0,
      num_estacionamientos: 0,
      observaciones: '',
      fecha_registro: new Date().toISOString().split('T')[0] // Fecha actual
    })

    // Limpiar formulario
    const clearForm = () => {
      Object.keys(formData).forEach(key => {
        if (typeof formData[key] === 'number') {
          formData[key] = 0
        } else if (key === 'fecha_registro') {
          formData[key] = new Date().toISOString().split('T')[0]
        } else {
          formData[key] = ''
        }
      })
      // Limpiar archivo seleccionado
      removeFile()
    }

    // Métodos para manejo de archivos
    const triggerFileInput = () => {
      fileInput.value?.click()
    }

    const handleFileSelect = (event) => {
      const file = event.target.files[0]
      if (file) {
        // Validar tipo de archivo
        if (!file.type.startsWith('image/')) {
          alert('Por favor seleccione un archivo de imagen')
          return
        }
        
        // Validar tamaño (máximo 5MB)
        if (file.size > 5 * 1024 * 1024) {
          alert('El archivo es demasiado grande. Máximo 5MB permitido.')
          return
        }

        selectedFile.value = file
        
        // Crear vista previa
        const reader = new FileReader()
        reader.onload = (e) => {
          filePreview.value = e.target.result
        }
        reader.readAsDataURL(file)
      }
    }

    const removeFile = () => {
      selectedFile.value = null
      filePreview.value = null
      if (fileInput.value) {
        fileInput.value.value = ''
      }
    }

    const formatFileSize = (bytes) => {
      if (bytes === 0) return '0 Bytes'
      
      const k = 1024
      const sizes = ['Bytes', 'KB', 'MB', 'GB']
      const i = Math.floor(Math.log(bytes) / Math.log(k))
      
      return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
    }

    // Calcular totales
    const totalUsos = computed(() => {
      return formData.num_viviendas + 
             formData.num_comercios + 
             formData.num_industrias + 
             formData.num_centros_educacion + 
             formData.num_centros_salud + 
             formData.num_espacios_religiosos + 
             formData.num_estacionamientos
    })

    // Manejar envío del formulario
    const handleSubmit = async () => {
      if (!props.selectedProperty) {
        alert('⚠️ Por favor selecciona un lote en el mapa')
        return
      }

      loading.value = true

      try {
        const registrationData = {
          lote: {
            codigo_catastral: props.selectedProperty.codigo_catastral,
            direccion: props.selectedProperty.direccion,
            area_terreno: props.selectedProperty.area_terreno
          },
          registro: {
            ...formData,
            total_usos: totalUsos.value,
            fecha_actualizacion: new Date().toISOString()
          },
          archivo: selectedFile.value ? {
            nombre: selectedFile.value.name,
            tamaño: selectedFile.value.size,
            tipo: selectedFile.value.type,
            url: filePreview.value // En una implementación real, esto sería la URL del archivo subido al servidor
          } : null
        }

        // Emitir datos al componente padre
        emit('submit', registrationData)

        // Emitir evento de registro completado para actualizar el mapa
        emit('registrationCompleted', {
          area: props.selectedProperty,
          registro: registrationData
        })

        // Mostrar mensaje de éxito
        alert('✅ Registro guardado correctamente')
        
        // Limpiar formulario después de guardar
        clearForm()

      } catch (error) {
        alert('❌ Error al guardar el registro. Inténtalo nuevamente.')
      } finally {
        loading.value = false
      }
    }

    // Resetear formulario cuando cambia la propiedad seleccionada
    watch(() => props.selectedProperty, (newProperty) => {
      if (newProperty) {
        // Opcional: Pre-llenar algunos campos basados en la propiedad
        // Por ejemplo, estimar número de viviendas por área
        const estimatedViviendas = Math.max(1, Math.floor(newProperty.area_terreno / 120))
        formData.num_viviendas = estimatedViviendas
      }
    })

    return {
      formData,
      loading,
      totalUsos,
      clearForm,
      handleSubmit,
      fileInput,
      selectedFile,
      filePreview,
      triggerFileInput,
      handleFileSelect,
      removeFile,
      formatFileSize
    }
  }
}
</script>

<style lang="scss" scoped>
.registration-form {
  width: 100%;
  height: 100%;
  background: white;
  display: flex;
  flex-direction: column;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
}

.form-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid #e5e7eb;
  background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
  color: white;
  border-radius: 8px 8px 0 0;

  h3 {
    margin: 0;
    font-size: 1.25rem;
    font-weight: 700;
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .close-btn {
    background: rgba(255, 255, 255, 0.2);
    border: none;
    color: white;
    width: 2rem;
    height: 2rem;
    border-radius: 50%;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: background-color 0.2s;

    &:hover {
      background: rgba(255, 255, 255, 0.3);
    }
  }
}

.form-content {
  flex: 1;
  padding: 1.5rem;
  overflow-y: auto;
}

.selected-property-info {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 1rem;
  margin-bottom: 1.5rem;

  &.new-area {
    background: linear-gradient(135deg, #ecfdf5 0%, #f0fdf4 100%);
    border: 1px solid #10b981;
    box-shadow: 0 4px 12px rgba(16, 185, 129, 0.1);
  }

  h4 {
    margin: 0 0 0.75rem 0;
    color: #1e293b;
    font-size: 1rem;
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .property-basic-info {
    p {
      margin: 0.25rem 0;
      font-size: 0.875rem;
      color: #64748b;

      strong {
        color: #334155;
      }

      &.new-area-note {
        background: #dcfce7;
        color: #166534;
        padding: 0.5rem;
        border-radius: 6px;
        font-size: 0.8rem;
        margin-top: 0.75rem;
        border-left: 3px solid #10b981;
      }
    }
  }
}

.no-selection {
  background: #fef3c7;
  border: 1px solid #f59e0b;
  border-radius: 8px;
  padding: 1.5rem;
  margin-bottom: 1.5rem;
  text-align: center;

  .selection-prompt {
    .icon {
      font-size: 2rem;
      display: block;
      margin-bottom: 0.5rem;
    }

    p {
      margin: 0;
      color: #92400e;
      font-size: 0.875rem;
    }
  }
}

.section-title {
  margin: 1.5rem 0 1rem 0;
  
  h4 {
    margin: 0;
    color: #1e293b;
    font-size: 1rem;
    padding-bottom: 0.5rem;
    border-bottom: 2px solid #e2e8f0;
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
}

.cadastral-form {
  .form-group {
    margin-bottom: 1.25rem;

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

    .form-input, .form-textarea {
      width: 100%;
      padding: 0.75rem;
      border: 1px solid #d1d5db;
      border-radius: 6px;
      font-size: 0.875rem;
      transition: border-color 0.2s, box-shadow 0.2s;
      box-sizing: border-box;

      &:focus {
        outline: none;
        border-color: #3b82f6;
        box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
      }

      &::placeholder {
        color: #9ca3af;
      }
    }

    .form-textarea {
      resize: vertical;
      min-height: 80px;
    }
  }
}

.form-actions {
  display: flex;
  gap: 0.75rem;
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
    border: 1px solid #d1d5db;

    &:hover:not(:disabled) {
      background: #e5e7eb;
    }
  }

  .btn-primary {
    background: linear-gradient(135deg, #10b981 0%, #059669 100%);
    color: white;

    &:hover:not(:disabled) {
      background: linear-gradient(135deg, #059669 0%, #047857 100%);
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
    }
  }
}

// Responsive
@media (max-width: 768px) {
  .form-header {
    padding: 1rem;

    h3 {
      font-size: 1.125rem;
    }
  }

  .form-content {
    padding: 1rem;
  }

  .form-actions {
    flex-direction: column;

    button {
      width: 100%;
    }
  }
}

// Estilos para archivo adjunto
.file-input-container {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  width: 100%;
}

.btn-file {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 0.9rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  flex: 1;
  justify-content: center;

  .file-icon {
    font-size: 1.2rem;
  }

  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
  }

  &.has-file {
    background: linear-gradient(135deg, #4ade80 0%, #16a34a 100%);
    
    &:hover {
      box-shadow: 0 4px 12px rgba(74, 222, 128, 0.3);
    }
  }
}

.btn-remove-file {
  padding: 0.5rem;
  background: #ef4444;
  color: white;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  transition: all 0.2s ease;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.9rem;

  &:hover {
    background: #dc2626;
    transform: scale(1.1);
  }
}

.file-preview {
  margin-top: 1rem;
  padding: 1rem;
  background: #f8fafc;
  border-radius: 8px;
  border: 2px dashed #e2e8f0;

  .preview-image {
    width: 100%;
    max-width: 300px;
    height: auto;
    max-height: 200px;
    object-fit: cover;
    border-radius: 8px;
    margin-bottom: 0.5rem;
  }

  .file-info {
    .file-name {
      font-weight: 600;
      color: #374151;
      margin: 0 0 0.25rem 0;
      font-size: 0.9rem;
    }

    .file-size {
      color: #6b7280;
      margin: 0;
      font-size: 0.8rem;
    }
  }
}

@media (max-width: 768px) {
  .file-input-container {
    flex-direction: column;
    align-items: stretch;
  }

  .btn-file {
    width: 100%;
  }

  .btn-remove-file {
    align-self: flex-end;
    margin-top: 0.5rem;
  }

  .file-preview {
    .preview-image {
      max-width: 100%;
      max-height: 150px;
    }
  }
}
</style>