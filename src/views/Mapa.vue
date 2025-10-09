<template>
  <div class="mapa-catastral">
    <div class="mapa-header">
      <h1>Sistema Catastral - San Miguel</h1>
      <p>Consulta y visualiza información catastral del distrito de San Miguel, Lima</p>
    </div>

    <div class="mapa-layout">
      <!-- Panel de información -->
      <div class="info-panel">
        <div class="panel-header">
          <h3>Información Catastral</h3>
          <p>Haz clic en una propiedad del mapa para ver sus detalles</p>
        </div>
        
        <!-- Estado sin selección -->
        <div v-if="!selectedProperty" class="no-selection">
          <div class="no-selection-content">
            <svg width="48" height="48" fill="currentColor" viewBox="0 0 20 20" class="no-selection-icon">
              <path fill-rule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 011 1v12a1 1 0 01-1 1H4a1 1 0 01-1-1V4zm2 1v10h10V5H5z" clip-rule="evenodd" />
              <path d="M7 7h6v2H7V7zM7 11h6v2H7v-2z" />
            </svg>
            <h4>Sin propiedad seleccionada</h4>
            <p>Explora el mapa y haz clic en cualquier lote para ver información detallada de la propiedad</p>
          </div>
        </div>
        
        <!-- Información de propiedad seleccionada -->
        <div v-if="selectedProperty" class="property-info">
          <div class="property-header">
            <h3>{{ selectedProperty.codigo_catastral }}</h3>
            <button @click="clearSelection" class="close-btn">
              <svg width="16" height="16" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd" />
              </svg>
            </button>
          </div>
          
          <div class="property-details">
            <div class="detail-group">
              <h4>Información General</h4>
              <p><strong>Dirección:</strong> {{ selectedProperty.direccion }}</p>
              <p><strong>Propietario:</strong> {{ selectedProperty.propietario }}</p>
              <p><strong>Uso actual:</strong> {{ selectedProperty.uso_actual }}</p>
            </div>

            <div class="detail-group">
              <h4>Información Tributaria</h4>
              <p><strong>Impuesto Predial Anual:</strong> S/ {{ selectedProperty.impuesto_predial_anual?.toLocaleString() || '0' }}</p>
              <p><strong>Estado de Pago:</strong> 
                <span :class="getStatusClass(selectedProperty.estado_pago)">
                  {{ selectedProperty.estado_pago }}
                </span>
              </p>
              <p v-if="selectedProperty.deuda_acumulada > 0" class="debt-warning">
                <strong>Deuda Pendiente:</strong> S/ {{ selectedProperty.deuda_acumulada.toLocaleString() }}
              </p>
              <p><strong>Último Pago:</strong> {{ formatDate(selectedProperty.ultimo_pago) }}</p>
            </div>

            <div class="detail-group">
              <h4>Dimensiones</h4>
              <p><strong>Área terreno:</strong> {{ selectedProperty.area_terreno }} m²</p>
              <p><strong>Área construida:</strong> {{ selectedProperty.area_construida }} m²</p>
              <p v-if="selectedProperty.frente"><strong>Frente:</strong> {{ selectedProperty.frente }} m</p>
              <p v-if="selectedProperty.fondo"><strong>Fondo:</strong> {{ selectedProperty.fondo }} m</p>
            </div>

            <div class="detail-group" v-if="selectedProperty.valor_comercial">
              <h4>Valorización</h4>
              <p><strong>Valor comercial:</strong> S/ {{ selectedProperty.valor_comercial.toLocaleString() }}</p>
            </div>

            <button @click="showPropertyDetails(selectedProperty.codigo_catastral)" class="generate-report-btn">
              Ver detalles completos
            </button>
  
          </div>
        </div>
      </div>

      <!-- Contenedor del mapa -->
      <div class="map-container">
        <!-- Controles del mapa -->
        <div class="map-controls">
          <div class="map-tools">
            <button @click="loadCadastralData" class="tool-btn" :disabled="loading">
              <span v-if="loading" class="spinner"></span>
              <span v-else>Cargar Datos</span>
            </button>
            <button @click="exportData" class="tool-btn">
              Exportar
            </button>
            <!-- <button 
              @click="toggleAreaSelection" 
              class="tool-btn area-select-btn" 
              :class="{ active: isAreaSelectionMode }"
              :disabled="loading"
            >
              <span v-if="isAreaSelectionMode">🎯 Seleccionar Área</span>
              <span v-else>📍 Seleccionar Área</span>
            </button>
            <button @click="toggleRegistrationForm" class="tool-btn registration-btn" :class="{ active: showRegistrationForm }">
              📋 Registro
            </button> -->
          </div>
        </div>

        <!-- Mapa Leaflet -->
        <div id="cadastral-map" class="leaflet-map"></div>

        <!-- Información del mapa -->
        <div class="map-info">
          <div class="coords-display">
            <span>{{ currentCoords }}</span>
          </div>
          <div class="scale-info">
            <span>Zoom: {{ currentZoom }}</span>
          </div>
        </div>
      </div>

      <!-- Panel de formulario de registro -->
      <div class="registration-panel" :class="{ active: showRegistrationForm }">
        <PropertyRegistrationForm
          :selectedProperty="selectedProperty"
          :visible="showRegistrationForm"
          @close="toggleRegistrationForm"
          @submit="handleRegistrationSubmit"
          @registrationCompleted="handleRegistrationCompleted"
        />
      </div>
    </div>

    <!-- Loading overlay -->
    <div v-if="loading" class="loading-overlay">
      <div class="loading-content">
        <div class="spinner-large"></div>
        <p>Cargando datos catastrales...</p>
      </div>
    </div>

    <!-- Toast notifications -->
    <div v-if="notification" class="notification" :class="notification.type">
      <p>{{ notification.message }}</p>
      <button @click="clearNotification" class="notification-close">×</button>
    </div>

    <!-- Modal de detalles de propiedad -->
    <PropertyDetailsModal
      :isVisible="showModal"
      :propertyCode="selectedPropertyCode"
      @close="closeModal"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import PropertyDetailsModal from '@/components/PropertyDetailsModal.vue'
import PropertyRegistrationForm from '@/components/PropertyRegistrationForm.vue'
import { useCadastralData } from '@/composables/useCadastralData'
import { useLeafletMap } from '@/composables/useLeafletMap'

// Composables
const { 
  loadProperties, 
  getPropertyDetails, 
  cadastralData, 
  generatePopupContent, 
  savePropertyRegistration 
} = useCadastralData()
const { initMap, addCadastralLayer, highlightProperty, getMapBounds, clearLayers } = useLeafletMap()

// Estado reactivo
const selectedProperty = ref(null)
const loading = ref(false)
const notification = ref(null)
const currentCoords = ref('-12.0776, -77.0865')
const currentZoom = ref(15)
const showModal = ref(false)
const selectedPropertyCode = ref(null)
const showRegistrationForm = ref(false)
const isAreaSelectionMode = ref(false)
const selectedArea = ref(null)
const temporaryMarker = ref(null)
const registeredPolygons = ref([])

// Capas del mapa
const mapLayers = ref({
  cadastral: true,
  boundaries: false,
  streets: false
})

// Variables para el mapa
let map = null

// Watcher para debuggear cambios en selectedProperty
watch(selectedProperty, (newValue, oldValue) => {
  
  // Limpiar marcador de selección de área si no hay propiedad seleccionada
  if (!newValue && window.areaSelectionMarker && map) {
    map.removeLayer(window.areaSelectionMarker)
    window.areaSelectionMarker = null
  }
})

/**
 * Inicializa el mapa de Leaflet
 */
const initializeMap = async () => {
  try {
    const mapContainer = document.getElementById('cadastral-map')
    if (!mapContainer) return

    // Inicializar mapa centrado en San Miguel
    map = initMap(mapContainer, {
      center: [-12.0776, -77.0865],
      zoom: 15
    })

    // Cargar datos iniciales
    await loadCadastralData()

    // Configurar eventos del mapa
    setupMapEvents()

  } catch (error) {
    showNotification('Error al inicializar el mapa', 'error')
  }
}

/**
 * Configura eventos del mapa
 */
const setupMapEvents = () => {
  if (!map) return

  // Actualizar coordenadas al mover el mouse
  map.on('mousemove', (e) => {
    const { lat, lng } = e.latlng
    currentCoords.value = `${lat.toFixed(6)}, ${lng.toFixed(6)}`
  })

  // Actualizar zoom
  map.on('zoomend', () => {
    currentZoom.value = map.getZoom()
  })
}

/**
 * Carga datos catastrales del área visible
 */
const loadCadastralData = async () => {
  loading.value = true
  
  try {
    await loadProperties()
    
    if (mapLayers.value.cadastral && cadastralData.properties?.length > 0) {
      addCadastralLayer({
        type: 'FeatureCollection',
        features: cadastralData.properties
      })
    }
    
    showNotification(`${cadastralData.properties?.length || 0} propiedades cargadas`, 'success')
    
  } catch (error) {
    console.error('Error loading cadastral data:', error)
    showNotification('Error al cargar datos catastrales', 'error')
    
  } finally {
    loading.value = false
  }
}

// Variable para prevenir múltiples ejecuciones
let isProcessingPropertySelection = false

/**
 * Maneja la selección de una propiedad desde el evento
 */
const handlePropertySelected = async (event) => {
  // Prevenir múltiples ejecuciones simultáneas
  if (isProcessingPropertySelection) {
    return
  }
  
  isProcessingPropertySelection = true
  
  try {
    const property = event.detail
    
    if (!property) {
      console.warn('⚠️ No property data in event')
      return
    }
    // El evento ya contiene todos los datos necesarios
    selectedProperty.value = property
    // Mostrar notificación
    const codigoCatastral = property.codigo_catastral || 'Sin código'
    showNotification(`Propiedad ${codigoCatastral} seleccionada`, 'info')
    
  } catch (error) {
    showNotification('Error al obtener detalles de la propiedad', 'error')
  } finally {
    // Liberar el lock después de un breve delay
    setTimeout(() => {
      isProcessingPropertySelection = false
    }, 500)
  }
}



/**
 * Limpia la selección actual
 */
const clearSelection = () => {
  selectedProperty.value = null
  selectedArea.value = null
  
  // Limpiar marcador de área seleccionada
  if (window.areaSelectionMarker && map) {
    map.removeLayer(window.areaSelectionMarker)
    window.areaSelectionMarker = null
  }
  
  // Desactivar modo de selección si está activo
  if (isAreaSelectionMode.value) {
    isAreaSelectionMode.value = false
    disableAreaSelectionMode()
  }
  
  clearLayers()
}

/**
 * Toggle de capa catastral
 */
const toggleCadastralLayer = () => {
  if (mapLayers.value.cadastral) {
    loadCadastralData()
  } else {
    clearLayers()
  }
}


const toggleRegistrationForm = () => {
  showRegistrationForm.value = !showRegistrationForm.value
}

/**
 * Toggle del modo de selección de área
 */
const toggleAreaSelection = () => {
  isAreaSelectionMode.value = !isAreaSelectionMode.value
  
  if (isAreaSelectionMode.value) {
    // Activar modo de selección de área
    enableAreaSelectionMode()
    showNotification('🎯 Click en el mapa para seleccionar un área para registrar', 'info')
  } else {
    // Desactivar modo de selección de área
    disableAreaSelectionMode()
    selectedArea.value = null
    selectedProperty.value = null
    showNotification('📍 Modo selección de área desactivado', 'info')
  }
}

/**
 * Habilita el modo de selección de área
 */
const enableAreaSelectionMode = () => {
  if (!map) return
  
  // Cambiar cursor del mapa
  map.getContainer().style.cursor = 'crosshair'
  
  // Remover eventos de click existentes y agregar el nuevo
  map.off('click')
  map.on('click', handleAreaSelection)
}

/**
 * Deshabilita el modo de selección de área
 */
const disableAreaSelectionMode = () => {
  if (!map) return
  
  // Restaurar cursor normal
  map.getContainer().style.cursor = ''
  
  // Remover evento de selección de área y restaurar eventos normales
  map.off('click', handleAreaSelection)
  setupMapEvents() // Restaurar eventos normales del mapa
}

/**
 * Maneja la selección de área en el mapa
 */
const handleAreaSelection = (event) => {
  if (!isAreaSelectionMode.value) return
  
  const { lat, lng } = event.latlng
  
  // Crear un área simulada basada en las coordenadas clickeadas
  const simulatedArea = {
    type: 'Feature',
    properties: {
      codigo_catastral: `NUEVO_${Date.now()}`,
      direccion: `Área seleccionada en ${lat.toFixed(6)}, ${lng.toFixed(6)}`,
      distrito: 'San Miguel',
      area_terreno: 250, // Área estimada por defecto
      area_construida: 0,
      uso_actual: 'Por definir',
      zonificacion: 'Por definir',
      propietario: 'Por registrar',
      // Valores por defecto para el registro
      valor_terreno: 0,
      valor_construccion: 0,
      valor_comercial: 0,
      valor_catastral: 0,
      impuesto_predial: 0,
      impuesto_predial_anual: 0,
      estado_pago: 'Nuevo registro',
      deuda_acumulada: 0,
      ultimo_pago: null,
      // Coordenadas seleccionadas
      lat: lat,
      lng: lng,
      fecha_seleccion: new Date().toISOString(),
      es_area_nueva: true // Marca que es un área nueva para registro
    },
    geometry: {
      type: 'Point',
      coordinates: [lng, lat]
    }
  }
  
  selectedArea.value = simulatedArea
  selectedProperty.value = simulatedArea.properties
  
  // Agregar marcador visual en el mapa
  if (window.L && mapInstance.value) {
    removeTemporaryMarker()
    
    // Crear nuevo marcador temporal
    temporaryMarker.value = window.L.marker([lat, lng], {
      icon: window.L.divIcon({
        className: 'area-selection-marker',
        html: '📍',
        iconSize: [30, 30],
        iconAnchor: [15, 30]
      })
    }).addTo(mapInstance.value)
    
    // Agregar popup al marcador
    temporaryMarker.value.bindPopup(`
      <div class="selection-popup">
        <h4>🆕 Nueva Área Seleccionada</h4>
        <p><strong>Coordenadas:</strong> ${lat.toFixed(6)}, ${lng.toFixed(6)}</p>
        <p><strong>Código:</strong> ${simulatedArea.properties.codigo_catastral}</p>
        <p>Use el formulario de registro para completar la información</p>
      </div>
    `).openPopup()
  }
  
  // Desactivar modo de selección automáticamente
  isAreaSelectionMode.value = false
  disableAreaSelectionMode()
  
  // Mostrar formulario de registro automáticamente
  showRegistrationForm.value = true
  
  showNotification(`✅ Área seleccionada en ${lat.toFixed(4)}, ${lng.toFixed(4)}`, 'success')
}

/**
 * Maneja el envío del formulario de registro
 */
const handleRegistrationSubmit = (registrationData) => {
  try {
    
    // Guardar usando el composable
    const savedRegistration = savePropertyRegistration(registrationData)
    
    // Mostrar notificación de éxito
    showNotification(`✅ Registro catastral guardado correctamente (ID: ${savedRegistration.id})`, 'success')
    
    
  } catch (error) {
    console.error('❌ Error al procesar registro:', error)
    showNotification('❌ Error al guardar el registro catastral', 'error')
  }
}

/**
 * Maneja la finalización del registro para convertir área temporal a permanente
 */
const handleRegistrationCompleted = (eventData) => {
  try {
    
    const { area, registro } = eventData
    
    // Crear el polígono permanente azul en el lugar del marcador temporal
    createRegisteredAreaPolygon(area, registro)
    
    // Remover el marcador temporal
    removeTemporaryMarker()
    
    // Cerrar el formulario de registro
    showRegistrationForm.value = false
    
    // Limpiar área seleccionada
    selectedArea.value = null
    selectedProperty.value = null
    
    // Desactivar modo de selección de área
    isAreaSelectionMode.value = false
    
    // Mostrar notificación final
    showNotification('🎉 ¡Área registrada exitosamente! Ahora aparece como lote oficial.', 'success')
    
  } catch (error) {
    console.error('❌ Error al finalizar registro:', error)
    showNotification('❌ Error al completar el registro', 'error')
  }
}


/**
 * Crea un polígono azul permanente para representar el área registrada
 */
const createRegisteredAreaPolygon = (area, registro) => {
  if (!window.L || !mapInstance.value) return
  
  const { lat, lng } = area
  
  // Crear un pequeño polígono rectangular alrededor del punto clickeado
  const offset = 0.0002 // Aproximadamente 20 metros
  const polygon = window.L.polygon([
    [lat - offset, lng - offset],
    [lat - offset, lng + offset], 
    [lat + offset, lng + offset],
    [lat + offset, lng - offset]
  ], {
    color: '#2563eb',      // Azul como los lotes existentes
    weight: 2,
    opacity: 0.8,
    fillColor: '#3b82f6',
    fillOpacity: 0.3
  })
  
  // Generar contenido del popup con los datos del registro
  const popupContent = generateRegisteredAreaPopup(area, registro)
  
  // Agregar popup al polígono
  polygon.bindPopup(popupContent)
  
  // Agregar el polígono al mapa
  polygon.addTo(mapInstance.value)
  
  // Guardar referencia del polígono para futuro manejo
  if (!registeredPolygons.value) {
    registeredPolygons.value = []
  }
  registeredPolygons.value.push(polygon)
  
}

/**
 * Genera el contenido del popup para áreas registradas
 */
const generateRegisteredAreaPopup = (area, registro) => {
  const { lote, registro: regData, archivo } = registro
  
  return `
    <div class="popup-content registered-area">
      <div class="popup-header">
        <h4>🏠 ${lote.codigo_catastral}</h4>
        <span class="status-badge registered">REGISTRADO</span>
      </div>
      
      <div class="popup-body">
        <div class="popup-field">
          <span class="field-label">📍 Coordenadas</span>
          <span class="field-value">${area.lat.toFixed(6)}, ${area.lng.toFixed(6)}</span>
        </div>
        
        <div class="popup-field">
          <span class="field-label">📐 Área Terreno</span>
          <span class="field-value">${lote.area_terreno} m²</span>
        </div>
        
        <div class="popup-field">
          <span class="field-label">🏠 Viviendas</span>
          <span class="field-value">${regData.num_viviendas}</span>
        </div>
        
        <div class="popup-field">
          <span class="field-label">🏪 Comercios</span>
          <span class="field-value">${regData.num_comercios}</span>
        </div>
        
        <div class="popup-field">
          <span class="field-label">🏭 Industrias</span>
          <span class="field-value">${regData.num_industrias}</span>
        </div>
        
        <div class="popup-field">
          <span class="field-label">📅 Fecha Registro</span>
          <span class="field-value">${new Date(regData.fecha_registro).toLocaleDateString('es-PE')}</span>
        </div>
        
        ${regData.observaciones ? `
          <div class="popup-field">
            <span class="field-label">📝 Observaciones</span>
            <span class="field-value">${regData.observaciones}</span>
          </div>
        ` : ''}
        
        ${archivo ? `
          <div class="popup-field">
            <span class="field-label">📷 Foto Adjunta</span>
            <span class="field-value">✅ ${archivo.nombre}</span>
          </div>
        ` : ''}
        
        <div class="popup-field total">
          <span class="field-label">📊 Total Usos</span>
          <span class="field-value"><strong>${regData.total_usos}</strong></span>
        </div>
      </div>
      
      <style>
        .popup-content.registered-area { max-width: 300px; }
        .popup-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
        .popup-header h4 { margin: 0; color: #1e293b; }
        .status-badge.registered { 
          background: #10b981; 
          color: white; 
          padding: 2px 8px; 
          border-radius: 12px; 
          font-size: 10px; 
          font-weight: bold;
        }
        .popup-field { 
          display: flex; 
          justify-content: space-between; 
          margin: 5px 0; 
          padding: 3px 0;
          border-bottom: 1px solid #f1f5f9;
        }
        .popup-field.total { 
          border-top: 2px solid #e2e8f0; 
          margin-top: 10px; 
          padding-top: 8px;
          background: #f8fafc;
        }
        .field-label { 
          font-weight: 600; 
          color: #475569; 
          font-size: 12px;
        }
        .field-value { 
          color: #1e293b; 
          font-size: 12px;
        }
      </style>
    </div>
  `
}

/**
 * Remueve el marcador temporal del área seleccionada
 */
const removeTemporaryMarker = () => {
  if (temporaryMarker.value && mapInstance.value) {
    mapInstance.value.removeLayer(temporaryMarker.value)
    temporaryMarker.value = null
    console.log('🗑️ Marcador temporal removido')
  }
}

/**
 * Exporta datos del área visible
 */
const exportData = () => {
  try {
    const data = {
      bounds: getMapBounds(),
      properties: cadastralData.properties,
      timestamp: new Date().toISOString()
    }
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    
    const a = document.createElement('a')
    a.href = url
    a.download = `catastro_san_miguel_${new Date().toISOString().split('T')[0]}.json`
    a.click()
    
    URL.revokeObjectURL(url)
    showNotification('Datos exportados correctamente', 'success')
    
  } catch (error) {
    console.error('Error exporting data:', error)
    showNotification('Error al exportar datos', 'error')
  }
}

/**
 * Resetea la vista del mapa
 */
const resetMapView = () => {
  if (map) {
    map.setView([-12.0776, -77.0865], 15)
    showNotification('Vista restablecida', 'info')
  }
}

/**
 * Genera reporte de la propiedad seleccionada
 */
const generateReport = () => {
  if (!selectedProperty.value) return
  
  // Aquí implementarías la generación del reporte
  showNotification('Generando reporte...', 'info')
  
  // Simular generación de reporte
  setTimeout(() => {
    showNotification('Reporte generado correctamente', 'success')
  }, 2000)
}

/**
 * Muestra notificación
 */
const showNotification = (message, type = 'info') => {
  notification.value = { message, type }
  
  setTimeout(() => {
    notification.value = null
  }, 5000)
}

/**
 * Limpia notificación
 */
const clearNotification = () => {
  notification.value = null
}

/**
 * Muestra el modal de detalles de propiedad
 */
const showPropertyDetails = (propertyCode) => {
  selectedPropertyCode.value = propertyCode
  showModal.value = true
}

/**
 * Cierra el modal de detalles
 */
const closeModal = () => {
  showModal.value = false
  selectedPropertyCode.value = null
}

/**
 * Limpia la propiedad seleccionada
 */
const clearSelectedProperty = () => {
  selectedProperty.value = null
}

/**
 * Maneja el evento de ver detalles completos desde el popup
 */
const handleViewPropertyDetails = (event) => {
  const propertyCode = event.detail
  showPropertyDetails(propertyCode)
}

/**
 * Obtiene la clase CSS para el estado de pago
 */
const getStatusClass = (estado) => {
  switch (estado) {
    case 'Al día': return 'status-paid'
    case 'Con deuda': return 'status-debt'
    case 'Moroso': return 'status-overdue'
    default: return ''
  }
}

/**
 * Formatea una fecha para mostrar
 */
const formatDate = (dateString) => {
  if (!dateString) return 'Sin registro'
  const date = new Date(dateString)
  return date.toLocaleDateString('es-PE', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

// Configurar eventos al montar
onMounted(async () => {
  // Inicializar mapa
  await initializeMap()
  
  // Configurar event listeners
  window.addEventListener('propertySelected', handlePropertySelected)
  window.addEventListener('viewPropertyDetails', handleViewPropertyDetails)
})

// Cleanup al desmontar
onUnmounted(() => {
  window.removeEventListener('propertySelected', handlePropertySelected)
  window.removeEventListener('viewPropertyDetails', handleViewPropertyDetails)
})
</script>

<style lang="scss" scoped>
.mapa-catastral {
  width: 100%;
  height: 100vh;
  display: flex;
  flex-direction: column;
  position: relative;
}

.mapa-header {
  background: var(--color-background-soft);
  padding: var(--spacing-lg);
  border-bottom: 1px solid var(--color-border);

  h1 {
    font-size: 2rem;
    font-weight: 700;
    margin: 0 0 0.5rem 0;
    color: var(--color-heading);
  }

  p {
    font-size: 1rem;
    color: var(--color-text);
    margin: 0;
  }
}

.mapa-layout {
  display: grid;
  grid-template-columns: 320px 1fr auto;
  flex: 1;
  min-height: 0;

  @media (max-width: 1024px) {
    grid-template-columns: 300px 1fr auto;
  }

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    grid-template-rows: auto 1fr;
  }
}

.info-panel {
  background: var(--color-background);
  border-right: 1px solid var(--color-border);
  overflow-y: auto;
  display: flex;
  flex-direction: column;

  @media (max-width: 768px) {
    border-right: none;
    border-bottom: 1px solid var(--color-border);
    max-height: 50vh;
  }
}

.panel-header {
  padding: var(--spacing-lg);
  background: var(--color-background-soft);
  border-bottom: 1px solid var(--color-border);
  
  h3 {
    margin: 0 0 var(--spacing-xs) 0;
    color: var(--color-heading);
    font-size: var(--font-size-lg);
  }
  
  p {
    margin: 0;
    color: var(--color-text-light);
    font-size: var(--font-size-sm);
  }
}

.no-selection {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--spacing-xl);
}

.no-selection-content {
  text-align: center;
  max-width: 280px;
  
  .no-selection-icon {
    color: var(--color-text-light);
    margin-bottom: var(--spacing-md);
  }
  
  h4 {
    margin: 0 0 var(--spacing-sm) 0;
    color: var(--color-heading);
    font-size: var(--font-size-base);
  }
  
  p {
    margin: 0;
    color: var(--color-text-light);
    font-size: var(--font-size-sm);
    line-height: 1.5;
  }
}

.property-info {
  margin-top: var(--spacing-lg);
  padding: var(--spacing-lg);
  background: var(--color-background-soft);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  margin: var(--spacing-lg);
}

.property-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--spacing-md);

  h3 {
    margin: 0;
    color: var(--color-heading);
    font-size: var(--font-size-lg);
  }
}

.close-btn {
  background: none;
  border: none;
  color: var(--color-text-light);
  cursor: pointer;
  padding: var(--spacing-xs);
  border-radius: var(--radius-sm);

  &:hover {
    background: var(--color-background-mute);
    color: var(--color-text);
  }
}

.property-details {
  .detail-group {
    margin-bottom: var(--spacing-lg);

    h4 {
      margin: 0 0 var(--spacing-sm) 0;
      color: var(--color-brand);
      font-size: var(--font-size-base);
      border-bottom: 1px solid var(--color-border);
      padding-bottom: var(--spacing-xs);
    }

    p {
      margin: var(--spacing-xs) 0;
      font-size: var(--font-size-sm);
      color: var(--color-text);
    }
  }
}

.generate-report-btn {
  width: 100%;
  padding: var(--spacing-sm) var(--spacing-md);
  background: var(--color-brand);
  color: white;
  border: none;
  border-radius: var(--radius-md);
  cursor: pointer;
  font-weight: 500;
  transition: background var(--transition-fast);

  &:hover {
    background: var(--color-brand-dark);
  }
}

// Estilos para estados de pago
.status-paid {
  color: #059669;
  font-weight: 600;
  background: #d1fae5;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 0.85rem;
}

.status-debt {
  color: #d97706;
  font-weight: 600;
  background: #fef3c7;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 0.85rem;
}

.status-overdue {
  color: #dc2626;
  font-weight: 600;
  background: #fee2e2;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 0.85rem;
}

.debt-warning {
  color: #dc2626 !important;
  font-weight: 600;
  background: #fef2f2;
  padding: var(--spacing-xs);
  border-radius: var(--radius-sm);
  border-left: 4px solid #ef4444;
}

.map-container {
  position: relative;
  display: flex;
  flex-direction: column;
}

.map-controls {
  background: var(--color-background-soft);
  border-bottom: 1px solid var(--color-border);
  padding: var(--spacing-md);
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--spacing-md);

  h4 {
    margin: 0 var(--spacing-md) 0 0;
    color: var(--color-heading);
    font-size: var(--font-size-sm);
  }
}

.layer-controls {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  flex-wrap: wrap;

  h4 {
    margin: 0;
    color: var(--color-heading);
    font-size: var(--font-size-sm);
  }
}

.layer-control {
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
  cursor: pointer;
  color: var(--color-text);
  font-size: var(--font-size-sm);

  input[type="checkbox"] {
    width: 16px;
    height: 16px;
    accent-color: var(--color-brand);
  }

  &:hover {
    color: var(--color-brand);
  }
}

.map-tools {
  display: flex;
  gap: var(--spacing-sm);
  flex-wrap: wrap;
}

.tool-btn {
  padding: var(--spacing-xs) var(--spacing-sm);
  background: var(--color-brand);
  color: white;
  border: none;
  border-radius: var(--radius-sm);
  cursor: pointer;
  font-size: var(--font-size-sm);
  font-weight: 500;
  transition: background var(--transition-fast);
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);

  &:hover:not(:disabled) {
    background: var(--color-brand-dark);
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
}

.spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top: 2px solid white;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

.leaflet-map {
  flex: 1;
  min-height: 400px;
  background: var(--color-background-mute);
}

.map-info {
  position: absolute;
  bottom: var(--spacing-md);
  left: var(--spacing-md);
  display: flex;
  gap: var(--spacing-md);
  pointer-events: none;
}

.coords-display, .scale-info {
  background: rgba(255, 255, 255, 0.9);
  padding: var(--spacing-xs) var(--spacing-sm);
  border-radius: var(--radius-sm);
  font-size: var(--font-size-xs);
  color: var(--color-text);
  box-shadow: var(--shadow-sm);
}

.loading-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.loading-content {
  text-align: center;
  color: var(--color-text);

  p {
    margin: var(--spacing-md) 0 0 0;
    font-size: var(--font-size-base);
  }
}

.spinner-large {
  width: 48px;
  height: 48px;
  border: 4px solid var(--color-border);
  border-top: 4px solid var(--color-brand);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

.notification {
  position: fixed;
  top: var(--spacing-lg);
  right: var(--spacing-lg);
  padding: var(--spacing-md);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-lg);
  z-index: 1001;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--spacing-md);
  min-width: 300px;
  max-width: 500px;

  &.success {
    background: #dcfce7;
    color: #166534;
    border: 1px solid #86efac;
  }

  &.error {
    background: #fee2e2;
    color: #991b1b;
    border: 1px solid #fca5a5;
  }

  &.info {
    background: #dbeafe;
    color: #1e40af;
    border: 1px solid #93c5fd;
  }

  p {
    margin: 0;
    font-size: var(--font-size-sm);
  }
}

.notification-close {
  background: none;
  border: none;
  font-size: var(--font-size-lg);
  cursor: pointer;
  color: inherit;
  opacity: 0.7;

  &:hover {
    opacity: 1;
  }
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

// Estilos para Leaflet
:global(.leaflet-container) {
  font-family: var(--font-family-sans);
}

:global(.cadastral-popup) {
  h3 {
    margin: 0 0 var(--spacing-sm) 0;
    color: var(--color-brand);
    font-size: var(--font-size-base);
  }

  p {
    margin: var(--spacing-xs) 0;
    font-size: var(--font-size-sm);
    color: var(--color-text);
  }
}

:global(.search-popup) {
  h3 {
    margin: 0 0 var(--spacing-sm) 0;
    color: var(--color-error);
    font-size: var(--font-size-base);
  }

  p {
    margin: var(--spacing-xs) 0;
    font-size: var(--font-size-sm);
    color: var(--color-text);
  }
}

// Estilos globales para botones
:global(.btn) {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
  transition: all 0.2s;

  &.btn-primary {
    background: #2c5530;
    color: white;

    &:hover {
      background: #1e3a1f;
    }
  }

  &.btn-secondary {
    background: #f3f4f6;
    color: #374151;
    border: 1px solid #d1d5db;

    &:hover {
      background: #e5e7eb;
    }
  }
}

// Responsive design
@media (max-width: 768px) {
  .mapa-header {
    padding: var(--spacing-md);

    h1 {
      font-size: 1.5rem;
    }
  }

  .map-controls {
    flex-direction: column;
    align-items: flex-start;
  }

  .layer-controls {
    width: 100%;
    justify-content: flex-start;
  }

  .map-tools {
    width: 100%;
    justify-content: flex-start;
  }

  .map-info {
    bottom: var(--spacing-sm);
    left: var(--spacing-sm);
    right: var(--spacing-sm);
    flex-direction: column;
  }

  .notification {
    top: var(--spacing-md);
    right: var(--spacing-md);
    left: var(--spacing-md);
    min-width: auto;
  }
}

@media (max-width: 480px) {
  .property-details .detail-group {
    margin-bottom: var(--spacing-md);
  }

  .leaflet-map {
    min-height: 300px;
  }
}

/* Estilos del Panel de Registro */
.registration-panel {
  width: 0;
  overflow: hidden;
  background: white;
  border-left: 1px solid var(--color-border);
  transition: width 0.3s ease-in-out;
  position: relative;

  &.active {
    width: 400px;
  }

  @media (max-width: 1024px) {
    &.active {
      width: 350px;
    }
  }

  @media (max-width: 768px) {
    position: fixed;
    top: 0;
    right: 0;
    bottom: 0;
    z-index: 1000;
    width: 0;
    border-left: none;
    box-shadow: -4px 0 20px rgba(0, 0, 0, 0.1);

    &.active {
      width: 90%;
      max-width: 400px;
    }
  }

  @media (max-width: 480px) {
    &.active {
      width: 100%;
    }
  }
}

/* Estilo del botón de registro */
.registration-btn {
  position: relative;
  overflow: hidden;

  &.active {
    background: linear-gradient(135deg, #10b981 0%, #059669 100%);
    color: white;
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
  }

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent);
    transition: left 0.5s;
  }

  &:hover::before {
    left: 100%;
  }
}

/* Estilo del botón de selección de área */
.area-select-btn {
  position: relative;
  overflow: hidden;

  &.active {
    background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
    color: white;
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(245, 158, 11, 0.3);
    animation: pulse-select 2s infinite;
  }

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent);
    transition: left 0.5s;
  }

  &:hover::before {
    left: 100%;
  }
}

@keyframes pulse-select {
  0%, 100% {
    box-shadow: 0 4px 12px rgba(245, 158, 11, 0.3);
  }
  50% {
    box-shadow: 0 4px 20px rgba(245, 158, 11, 0.5);
  }
}

/* Estilos para el marcador de selección de área */
:global(.area-selection-marker) {
  background: #f59e0b;
  border: 3px solid white;
  border-radius: 50%;
  width: 30px !important;
  height: 30px !important;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  box-shadow: 0 4px 12px rgba(245, 158, 11, 0.4);
  animation: marker-bounce 1s ease-in-out;
}

@keyframes marker-bounce {
  0%, 20%, 50%, 80%, 100% {
    transform: translateY(0);
  }
  40% {
    transform: translateY(-10px);
  }
  60% {
    transform: translateY(-5px);
  }
}

/* Estilos para el popup de selección */
:global(.selection-popup) {
  h4 {
    margin: 0 0 8px 0;
    color: #f59e0b;
    font-size: 14px;
  }

  p {
    margin: 4px 0;
    font-size: 12px;
    color: #374151;
  }
}

// Estilos para marcador de área seleccionada
:global(.area-selection-marker) {
  background: transparent !important;
  border: none !important;
  font-size: 24px;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.1); opacity: 0.7; }
  100% { transform: scale(1); opacity: 1; }
}

// Estilos para polígonos registrados
:global(.leaflet-popup-content) .registered-area {
  .status-badge {
    animation: fadeIn 0.5s ease-in;
  }
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(-10px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>