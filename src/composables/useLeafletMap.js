import { ref, onMounted, onUnmounted } from 'vue'
import L from 'leaflet'
import { useCadastralData } from './useCadastralData'

// Importar estilos de Leaflet
import 'leaflet/dist/leaflet.css'

// Configurar iconos de Leaflet para evitar problemas con webpack
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png'
})

// Configuración por defecto para San Miguel, Lima
const DEFAULT_CONFIG = {
  center: [-12.0776, -77.0865], // San Miguel, Lima
  zoom: 15,
  minZoom: 10,
  maxZoom: 20
}

export function useLeafletMap() {
  const mapContainer = ref(null)
  const map = ref(null)
  const layers = ref({
    base: null,
    cadastral: null,
    search: null,
    selected: null
  })

  /**
   * Inicializa el mapa de Leaflet
   * @param {HTMLElement} container - Contenedor del mapa
   * @param {Object} options - Opciones de configuración
   */
  const initMap = (container, options = {}) => {
    const config = { ...DEFAULT_CONFIG, ...options }
    
    // Crear el mapa
    map.value = L.map(container, {
      center: config.center,
      zoom: config.zoom,
      minZoom: config.minZoom,
      maxZoom: config.maxZoom,
      zoomControl: true,
      attributionControl: true
    })

    // Configurar capas base
    setupBaseLayers()
    
    // Configurar controles
    setupControls()
    
    return map.value
  }

  /**
   * Configura las capas base del mapa
   */
  const setupBaseLayers = () => {
    // Capa base - OpenStreetMap
    const osmLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19
    })

    // Capa base - Satellite (opcional)
    const satelliteLayer = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
      attribution: '© Esri, DigitalGlobe, GeoEye, Earthstar Geographics, CNES/Airbus DS, USDA, USGS, AeroGRID, IGN, and the GIS User Community',
      maxZoom: 19
    })

    // Agregar capa por defecto
    layers.value.base = osmLayer
    osmLayer.addTo(map.value)

    // Control de capas
    const baseLayers = {
      "Mapa": osmLayer,
      "Satélite": satelliteLayer
    }

    L.control.layers(baseLayers).addTo(map.value)
  }

  /**
   * Configura controles adicionales del mapa
   */
  const setupControls = () => {
    // Control de escala
    L.control.scale({
      position: 'bottomright',
      metric: true,
      imperial: false
    }).addTo(map.value)

    // Control personalizado para coordenadas
    const coordinatesControl = L.control({ position: 'bottomleft' })
    coordinatesControl.onAdd = function() {
      const div = L.DomUtil.create('div', 'coordinates-control')
      div.style.background = 'rgba(255, 255, 255, 0.9)'
      div.style.padding = '5px 10px'
      div.style.borderRadius = '4px'
      div.style.fontSize = '12px'
      div.innerHTML = 'Lat: 0.000, Lng: 0.000'
      return div
    }
    coordinatesControl.addTo(map.value)

    // Actualizar coordenadas al mover el mouse
    map.value.on('mousemove', (e) => {
      const { lat, lng } = e.latlng
      const coordsElement = document.querySelector('.coordinates-control')
      if (coordsElement) {
        coordsElement.innerHTML = `Lat: ${lat.toFixed(6)}, Lng: ${lng.toFixed(6)}`
      }
    })
  }

  /**
   * Configura eventos del mapa
   */


  /**
   * Agrega datos catastrales al mapa en formato GeoJSON
   * @param {Object} geoJsonData - Datos en formato GeoJSON
   */
  const addCadastralLayer = (geoJsonData) => {
    // Obtener la función de generación de popup del composable catastral
    const { generatePopupContent } = useCadastralData()
    
    // Remover capa anterior si existe
    if (layers.value.cadastral) {
      map.value.removeLayer(layers.value.cadastral)
    }

    // Crear nueva capa catastral
    layers.value.cadastral = L.geoJSON(geoJsonData, {
      style: (feature) => ({
        color: '#2563eb',
        weight: 2,
        opacity: 0.8,
        fillColor: '#3b82f6',
        fillOpacity: 0.3
      }),
      onEachFeature: (feature, layer) => {
        // Usar el popup optimizado para gestión tributaria
        const popupContent = generatePopupContent(feature.properties)
        
        layer.bindPopup(popupContent)
        
        // Eventos de interacción
        layer.on({
          mouseover: (e) => {
            e.target.setStyle({
              weight: 3,
              fillOpacity: 0.5
            })
          },
          mouseout: (e) => {
            layers.value.cadastral.resetStyle(e.target)
          },
          click: (e) => {
            e.originalEvent.stopPropagation()
            
            
            const event = new CustomEvent('propertySelected', {
              detail: feature.properties,
              bubbles: false // Evitar bubbling que puede causar loops
            })
            
            // Usar setTimeout para evitar conflictos con otros event listeners
            setTimeout(() => {
              window.dispatchEvent(event)
            }, 10)
          }
        })
      }
    })

    layers.value.cadastral.addTo(map.value)
    
    // Ajustar vista a los datos
    if (geoJsonData.features && geoJsonData.features.length > 0) {
      map.value.fitBounds(layers.value.cadastral.getBounds(), { padding: [20, 20] })
    }
  }

  /**
   * Agrega marcador de búsqueda
   * @param {Object} result - Resultado de búsqueda con coordenadas
   */
  const addSearchMarker = (result) => {
    // Remover marcador anterior
    if (layers.value.search) {
      map.value.removeLayer(layers.value.search)
    }

    // Crear icono personalizado
    const customIcon = L.divIcon({
      html: '<div style="background: #ef4444; width: 20px; height: 20px; border-radius: 50%; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3);"></div>',
      iconSize: [20, 20],
      iconAnchor: [10, 10],
      className: 'custom-search-marker'
    })

    // Crear marcador
    layers.value.search = L.marker(
      [result.coordenadas.lat, result.coordenadas.lng],
      { icon: customIcon }
    )

    // Popup con información
    const popupContent = `
      <div class="search-popup">
        <h3>${result.codigo_catastral}</h3>
        <p><strong>Dirección:</strong> ${result.direccion}</p>
        <p><strong>Propietario:</strong> ${result.propietario}</p>
      </div>
    `
    
    layers.value.search.bindPopup(popupContent).openPopup()
    layers.value.search.addTo(map.value)

    // Centrar mapa en el marcador
    map.value.setView([result.coordenadas.lat, result.coordenadas.lng], 18)
  }

  /**
   * Resalta una propiedad específica
   * @param {Object} property - Datos de la propiedad
   */
  const highlightProperty = (property) => {
    // Implementar lógica para resaltar propiedad específica
    if (layers.value.cadastral) {
      layers.value.cadastral.eachLayer((layer) => {
        if (layer.feature.properties.codigo_catastral === property.codigo_catastral) {
          layer.setStyle({
            color: '#ef4444',
            weight: 4,
            fillOpacity: 0.6
          })
          
          // Centrar en la propiedad
          map.value.fitBounds(layer.getBounds(), { padding: [50, 50] })
        }
      })
    }
  }

  /**
   * Limpia todas las capas del mapa
   */
  const clearLayers = () => {
    Object.keys(layers.value).forEach(key => {
      if (key !== 'base' && layers.value[key]) {
        map.value.removeLayer(layers.value[key])
        layers.value[key] = null
      }
    })
  }

  /**
   * Obtiene los límites actuales del mapa
   */
  const getMapBounds = () => {
    if (!map.value) return null
    
    const bounds = map.value.getBounds()
    return {
      northeast: bounds.getNorthEast(),
      southwest: bounds.getSouthWest()
    }
  }

  /**
   * Destruye el mapa y limpia recursos
   */
  const destroyMap = () => {
    if (map.value) {
      map.value.remove()
      map.value = null
    }
  }

  // Cleanup al desmontar el componente
  onUnmounted(() => {
    destroyMap()
  })

  return {
    mapContainer,
    map,
    layers,
    initMap,
    addCadastralLayer,
    addSearchMarker,
    highlightProperty,
    clearLayers,
    getMapBounds,
    destroyMap
  }
}