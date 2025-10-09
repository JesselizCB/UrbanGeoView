<template>
  <div v-if="isVisible" class="property-details-modal" @click.self="closeModal">
    <div class="modal-content">
      <!-- Header del modal -->
      <div class="modal-header">
        <div class="modal-title">
          <h2>{{ property?.codigo_catastral || 'Cargando...' }}</h2>
          <p class="modal-subtitle">{{ property?.direccion }}</p>
        </div>
        <button @click="closeModal" class="close-button">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>

      <!-- Contenido del modal -->
      <div class="modal-body" v-if="property">
        <div class="details-grid">
          <!-- Información básica -->
          <div class="detail-section">
            <h3>📍 Ubicación</h3>
            <div class="detail-item">
              <span class="label">Dirección:</span>
              <span class="value">{{ property.direccion }}</span>
            </div>
            <div class="detail-item">
              <span class="label">Distrito:</span>
              <span class="value">{{ property.distrito }}</span>
            </div>
            <div class="detail-item">
              <span class="label">Provincia:</span>
              <span class="value">{{ property.provincia || 'Lima' }}</span>
            </div>
            <div class="detail-item">
              <span class="label">Departamento:</span>
              <span class="value">{{ property.departamento || 'Lima' }}</span>
            </div>
          </div>

          <!-- Propietario -->
          <div class="detail-section">
            <h3>👤 Propietario</h3>
            <div class="detail-item">
              <span class="label">Nombre:</span>
              <span class="value">{{ property.propietario?.nombre || property.propietario }}</span>
            </div>
            <div class="detail-item">
              <span class="label">Documento:</span>
              <span class="value">{{ property.propietario?.documento || property.documento_propietario }}</span>
            </div>
            <div class="detail-item" v-if="property.propietario?.telefono">
              <span class="label">Teléfono:</span>
              <span class="value">{{ property.propietario.telefono }}</span>
            </div>
            <div class="detail-item" v-if="property.propietario?.email">
              <span class="label">Email:</span>
              <span class="value">{{ property.propietario.email }}</span>
            </div>
          </div>

          <!-- Dimensiones -->
          <div class="detail-section">
            <h3>📐 Dimensiones</h3>
            <div class="detail-item">
              <span class="label">Área de terreno:</span>
              <span class="value highlight">{{ property.dimensiones?.area_terreno || property.area_terreno }} m²</span>
            </div>
            <div class="detail-item">
              <span class="label">Área construida:</span>
              <span class="value highlight">{{ property.dimensiones?.area_construida || property.area_construida }} m²</span>
            </div>
            <div class="detail-item" v-if="property.dimensiones?.frente || property.frente">
              <span class="label">Frente:</span>
              <span class="value">{{ property.dimensiones?.frente || property.frente }} m</span>
            </div>
            <div class="detail-item" v-if="property.dimensiones?.fondo || property.fondo">
              <span class="label">Fondo:</span>
              <span class="value">{{ property.dimensiones?.fondo || property.fondo }} m</span>
            </div>
          </div>

          <!-- Características -->
          <div class="detail-section">
            <h3>🏠 Características</h3>
            <div class="detail-item">
              <span class="label">Uso actual:</span>
              <span class="value tag">{{ property.caracteristicas?.uso_actual || property.uso_actual }}</span>
            </div>
            <div class="detail-item">
              <span class="label">Zonificación:</span>
              <span class="value tag">{{ property.caracteristicas?.zonificacion || property.zonificacion }}</span>
            </div>
            <div class="detail-item" v-if="property.caracteristicas?.año_construccion || property.año_construccion">
              <span class="label">Año construcción:</span>
              <span class="value">{{ property.caracteristicas?.año_construccion || property.año_construccion }}</span>
            </div>
            <div class="detail-item" v-if="property.caracteristicas?.material_construccion || property.material_construccion">
              <span class="label">Material:</span>
              <span class="value">{{ property.caracteristicas?.material_construccion || property.material_construccion }}</span>
            </div>
            <div class="detail-item" v-if="property.caracteristicas?.estado_conservacion || property.estado_conservacion">
              <span class="label">Estado:</span>
              <span class="value">{{ property.caracteristicas?.estado_conservacion || property.estado_conservacion }}</span>
            </div>
            <div class="detail-item" v-if="property.caracteristicas?.pisos || property.pisos">
              <span class="label">Pisos:</span>
              <span class="value">{{ property.caracteristicas?.pisos || property.pisos }}</span>
            </div>
            <div class="detail-item" v-if="property.caracteristicas?.dormitorios || property.dormitorios">
              <span class="label">Dormitorios:</span>
              <span class="value">{{ property.caracteristicas?.dormitorios || property.dormitorios }}</span>
            </div>
            <div class="detail-item" v-if="property.caracteristicas?.baños || property.baños">
              <span class="label">Baños:</span>
              <span class="value">{{ property.caracteristicas?.baños || property.baños }}</span>
            </div>
          </div>

          <!-- Valores -->
          <div class="detail-section">
            <h3>💰 Valuación</h3>
            <div class="detail-item">
              <span class="label">Valor terreno:</span>
              <span class="value price">S/ {{ formatCurrency(property.valores?.valor_terreno || property.valor_terreno) }}</span>
            </div>
            <div class="detail-item">
              <span class="label">Valor construcción:</span>
              <span class="value price">S/ {{ formatCurrency(property.valores?.valor_construccion || property.valor_construccion) }}</span>
            </div>
            <div class="detail-item">
              <span class="label">Valor comercial total:</span>
              <span class="value price-highlight">S/ {{ formatCurrency(property.valores?.valor_total || property.valor_comercial) }}</span>
            </div>
            <div class="detail-item">
              <span class="label">Impuesto predial:</span>
              <span class="value price">S/ {{ formatCurrency(property.valores?.impuesto_predial || property.impuesto_predial) }}</span>
            </div>
          </div>

          <!-- Servicios -->
          <div class="detail-section">
            <h3>🔧 Servicios</h3>
            <div class="services-grid">
              <div class="service-item" :class="{ active: property.servicios?.agua || property.servicios?.agua }">
                <span class="service-icon">💧</span>
                <span>Agua</span>
              </div>
              <div class="service-item" :class="{ active: property.servicios?.desague || property.servicios?.desague }">
                <span class="service-icon">🚿</span>
                <span>Desagüe</span>
              </div>
              <div class="service-item" :class="{ active: property.servicios?.electricidad || property.servicios?.electricidad }">
                <span class="service-icon">⚡</span>
                <span>Electricidad</span>
              </div>
              <div class="service-item" :class="{ active: property.servicios?.telefono }">
                <span class="service-icon">📞</span>
                <span>Teléfono</span>
              </div>
              <div class="service-item" :class="{ active: property.servicios?.internet }">
                <span class="service-icon">🌐</span>
                <span>Internet</span>
              </div>
              <div class="service-item" :class="{ active: property.servicios?.gas }">
                <span class="service-icon">🔥</span>
                <span>Gas</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Acciones -->
        <div class="modal-actions">
          <button @click="exportProperty" class="btn btn-secondary">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
              <polyline points="7,10 12,15 17,10"></polyline>
              <line x1="12" y1="15" x2="12" y2="3"></line>
            </svg>
            Exportar datos
          </button>

        </div>
      </div>

      <!-- Loading state -->
      <div v-else class="modal-loading">
        <div class="loading-spinner"></div>
        <p>Cargando detalles de la propiedad...</p>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, watch } from 'vue'
import { useCadastralData } from '@/composables/useCadastralData'

export default {
  name: 'PropertyDetailsModal',
  props: {
    isVisible: {
      type: Boolean,
      default: false
    },
    propertyCode: {
      type: String,
      default: null
    }
  },
  emits: ['close'],
  setup(props, { emit }) {
    const { getPropertyDetails } = useCadastralData()
    const property = ref(null)
    const loading = ref(false)

    // Cargar detalles cuando se muestra el modal
    const loadPropertyDetails = async () => {
      if (!props.propertyCode) return
      
      loading.value = true
      try {
        const details = await getPropertyDetails(props.propertyCode)
        property.value = details // Ya son las propiedades directamente
      } catch (error) {
        console.error('Error loading property details:', error)
        property.value = null
      } finally {
        loading.value = false
      }
    }

    // Cargar datos cuando se muestra el modal
    watch(() => [props.isVisible, props.propertyCode], ([visible, code]) => {
      if (visible && code) {
        loadPropertyDetails()
      }
    }, { immediate: true })

    const closeModal = () => {
      emit('close')
      property.value = null
    }

    const formatCurrency = (value) => {
      if (!value) return '0'
      return new Intl.NumberFormat('es-PE').format(value)
    }

    const exportProperty = () => {
      if (!property.value) return
      
      const dataStr = JSON.stringify(property.value, null, 2)
      const dataBlob = new Blob([dataStr], { type: 'application/json' })
      const url = URL.createObjectURL(dataBlob)
      const link = document.createElement('a')
      link.href = url
      link.download = `propiedad_${property.value.codigo_catastral}.json`
      link.click()
      URL.revokeObjectURL(url)
    }

    const generateReport = () => {
      if (!property.value) return
      
      // Aquí puedes implementar la generación de reportes
      alert('Funcionalidad de reporte en desarrollo')
    }

    return {
      property,
      loading,
      closeModal,
      formatCurrency,
      exportProperty,
      generateReport
    }
  }
}
</script>

<style scoped lang="scss">
.property-details-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.75);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  padding: 20px;
  backdrop-filter: blur(4px);
}

.modal-content {
  background: white;
  border-radius: 16px;
  max-width: 900px;
  width: 100%;
  max-height: 90vh;
  overflow: hidden;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
  display: flex;
  flex-direction: column;
}

.modal-header {
  background: linear-gradient(135deg, #2c5530 0%, #4CAF50 100%);
  color: white;
  padding: 24px;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.modal-title {
  h2 {
    margin: 0 0 8px 0;
    font-size: 24px;
    font-weight: 700;
  }
}

.modal-subtitle {
  margin: 0;
  opacity: 0.9;
  font-size: 16px;
}

.close-button {
  background: rgba(255, 255, 255, 0.2);
  border: none;
  color: white;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background: rgba(255, 255, 255, 0.3);
  }
}

.modal-body {
  flex: 1;
  overflow-y: auto;
  padding: 24px;
}

.details-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 24px;
  margin-bottom: 24px;
}

.detail-section {
  background: #f9fafb;
  border-radius: 12px;
  padding: 20px;
  border: 1px solid #e5e7eb;

  h3 {
    margin: 0 0 16px 0;
    color: #1f2937;
    font-size: 18px;
    font-weight: 600;
    padding-bottom: 8px;
    border-bottom: 2px solid #8FBC8F;
  }
}

.detail-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid #f3f4f6;

  &:last-child {
    border-bottom: none;
  }

  .label {
    color: #6b7280;
    font-weight: 500;
    flex: 1;
  }

  .value {
    color: #1f2937;
    font-weight: 600;
    text-align: right;
    flex: 1;

    &.highlight {
      color: #2563eb;
      font-weight: 700;
    }

    &.price {
      color: #059669;
      font-weight: 600;
    }

    &.price-highlight {
      color: #dc2626;
      font-weight: 700;
      font-size: 18px;
    }

    &.tag {
      background: #dcfce7;
      color: #166534;
      padding: 4px 12px;
      border-radius: 16px;
      font-size: 14px;
    }
  }
}

.services-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 12px;
}

.service-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 12px;
  border-radius: 8px;
  background: #f3f4f6;
  color: #6b7280;
  transition: all 0.2s;

  &.active {
    background: #dcfce7;
    color: #166534;
    border: 1px solid #22c55e;
  }

  .service-icon {
    font-size: 24px;
    margin-bottom: 4px;
  }

  span:last-child {
    font-size: 12px;
    font-weight: 500;
  }
}

.modal-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  padding-top: 24px;
  border-top: 1px solid #e5e7eb;
}

.modal-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 24px;
  color: #6b7280;

  .loading-spinner {
    width: 40px;
    height: 40px;
    border: 4px solid #f3f4f6;
    border-top: 4px solid #4CAF50;
    border-radius: 50%;
    animation: spin 1s linear infinite;
    margin-bottom: 16px;
  }
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

// Responsive
@media (max-width: 768px) {
  .property-details-modal {
    padding: 10px;
  }

  .modal-content {
    max-height: 95vh;
  }

  .details-grid {
    grid-template-columns: 1fr;
    gap: 16px;
  }

  .modal-actions {
    flex-direction: column;
    
    .btn {
      justify-content: center;
    }
  }
}
</style>