import { ref, reactive } from 'vue'
import axios from 'axios'

// Configuración de ArcGIS
const ARCGIS_BASE_URL = 'https://services9.arcgis.com/yVH6oxa3v3XGZRFn/arcgis/rest/services/Map_SM/FeatureServer'
const ARCGIS_LOTES_LAYER = 1 // Capa de lotes




// Estado global para datos catastrales
const cadastralData = reactive({
  properties: [],
  loading: false,
  error: null,
  selectedProperty: null,
  searchResults: [],
  registrations: [] // Almacenamiento de registros catastrales
})

// Función para obtener datos desde ArcGIS
const loadPropertiesFromArcGIS = async (bounds = null) => {
  try {
    // Construir URL para consulta de ArcGIS
    let queryUrl = `${ARCGIS_BASE_URL}/${ARCGIS_LOTES_LAYER}/query`
    
    const params = new URLSearchParams({
      f: 'geojson',
      where: '1=1', // Obtener todos los registros
      outFields: '*', // Todos los campos
      returnGeometry: 'true',
      spatialRel: 'esriSpatialRelIntersects'
    })

    // Si hay bounds, agregar filtro espacial
    if (bounds) {
      params.append('geometry', JSON.stringify({
        xmin: bounds.southwest.lng,
        ymin: bounds.southwest.lat,
        xmax: bounds.northeast.lng,
        ymax: bounds.northeast.lat,
        spatialReference: { wkid: 4326 }
      }))
      params.append('geometryType', 'esriGeometryEnvelope')
    }

    const response = await axios.get(`${queryUrl}?${params.toString()}`)
    
    if (response.data && response.data.features) {
      // Transformar datos de ArcGIS al formato esperado por el frontend
      return response.data.features.map((feature, index) => {
        // Generar código catastral seguro
        const codigoCatastral = feature.properties.codigo || 
          `${feature.properties.cod_sector || '00'}-${feature.properties.cod_mzna || '000'}-${feature.properties.codigo || String(index + 1).padStart(3, '0')}`
        
        // Calcular valores estimados basados en área y zona
        const areaTerreno = feature.properties.Shape__Area || 0
        const areaConstruida = areaTerreno * 0.75 // Estimado 75% del terreno
        
        // Determinar zonificación por área y ubicación
        const zonificacion = areaTerreno > 300 ? 'RDM' : 
                           areaTerreno > 150 ? 'RDB' : 'RDA'
        
        // Calcular valores según zonificación
        const valorM2Terreno = zonificacion === 'RDM' ? 1200 : 
                             zonificacion === 'RDB' ? 950 : 750
        
        const valorTerreno = Math.round(areaTerreno * valorM2Terreno)
        const valorConstruccion = Math.round(areaConstruida * 800)
        const valorComercial = Math.round((valorTerreno + valorConstruccion) * 1.2)
        const impuestoPredial = Math.round(valorComercial * 0.005) // 0.5% del valor comercial
        
        return {
          type: 'Feature',
          properties: {
            // Mapear campos de ArcGIS a formato esperado
            codigo_catastral: codigoCatastral,
            direccion: feature.properties.Urbanizaci || 'Dirección no disponible',
            distrito: 'San Miguel',
            area_terreno: Math.round(areaTerreno),
            area_construida: Math.round(areaConstruida),
            uso_actual: areaTerreno > 500 ? 'Comercial' : 'Vivienda',
            zonificacion: zonificacion,
            propietario: 'Propietario no disponible',
            // Valuación calculada
            valor_terreno: valorTerreno,
            valor_construccion: valorConstruccion,
            valor_comercial: valorComercial,
            valor_catastral: valorTerreno + valorConstruccion,
            impuesto_predial: impuestoPredial,
            impuesto_predial_anual: impuestoPredial,
            // Estado tributario simulado
            estado_pago: Math.random() > 0.3 ? 'Al día' : (Math.random() > 0.5 ? 'Con deuda' : 'Moroso'),
            deuda_acumulada: Math.random() > 0.7 ? 0 : Math.floor(Math.random() * impuestoPredial * 3),
            ultimo_pago: '2024-01-15',
            // Características físicas
            pisos: feature.properties.Pisos || (areaTerreno > 200 ? 2 : 1),
            año_construccion: 2010 + Math.floor(Math.random() * 14), // Entre 2010-2024
            material_construccion: 'Noble',
            estado_conservacion: Math.random() > 0.7 ? 'Muy Bueno' : (Math.random() > 0.4 ? 'Bueno' : 'Regular'),
            dormitorios: Math.max(1, Math.floor(areaConstruida / 50)),
            baños: Math.max(1, Math.floor(areaConstruida / 80)),
            // Servicios básicos (San Miguel urbano)
            servicios: {
              agua: true,
              desague: true,
              electricidad: true
            },
            // Datos técnicos
            frente: Math.sqrt(areaTerreno) * 0.8,
            fondo: Math.sqrt(areaTerreno) * 1.2,
            cod_manzana: feature.properties.cod_mzna,
            cod_sector: feature.properties.cod_sector,
            urbanizacion: feature.properties.Urbanizaci,
            fecha_actualizacion: new Date().toISOString()
        },
        geometry: feature.geometry
        }
      })
    }
    
    return []
  } catch (error) {
    throw error
  }
}

// Composable principal para gestión de datos catastrales
export const useCadastralData = () => {
  
  // Función para cargar propiedades desde ArcGIS
  const loadProperties = async (bounds = null) => {
    cadastralData.loading = true
    cadastralData.error = null
    
    try {
      cadastralData.properties = await loadPropertiesFromArcGIS(bounds)
    } catch (error) {
      cadastralData.error = 'Error al cargar las propiedades catastrales'
      cadastralData.properties = []
    } finally {
      cadastralData.loading = false
    }
  }

  // Función para buscar propiedades por código catastral o dirección
  const searchProperties = async (query) => {
    cadastralData.loading = true
    cadastralData.error = null
    
    try {
      // Buscar en datos ya cargados desde ArcGIS
      const results = cadastralData.properties.filter(property => 
        property.properties.codigo_catastral.toLowerCase().includes(query.toLowerCase()) ||
        property.properties.direccion.toLowerCase().includes(query.toLowerCase()) ||
        property.properties.urbanizacion?.toLowerCase().includes(query.toLowerCase())
      )
      
      cadastralData.searchResults = results
    } catch (error) {
      cadastralData.error = 'Error al realizar la búsqueda'
      cadastralData.searchResults = []
    } finally {
      cadastralData.loading = false
    }
  }

  // Función para obtener detalles de una propiedad específica
  const getPropertyDetails = async (codigoCatastral) => {
    cadastralData.loading = true
    cadastralData.error = null
    
    try {
      // Buscar en datos ya cargados desde ArcGIS
      const property = cadastralData.properties.find(p => 
        p.properties.codigo_catastral === codigoCatastral
      )
      
      if (property) {
        cadastralData.selectedProperty = property
        return property.properties // Retornar las propiedades para el panel lateral
      } else {
        throw new Error('Propiedad no encontrada')
      }
    } catch (error) {
      cadastralData.error = 'Error al obtener los detalles de la propiedad'
      cadastralData.selectedProperty = null
      throw error
    } finally {
      cadastralData.loading = false
    }
  }



  // Función para generar el contenido del popup del mapa optimizado para gestión tributaria
  const generatePopupContent = (properties) => {
    const { 
      codigo_catastral, 
      direccion, 
      propietario,
      impuesto_predial_anual,
      estado_pago,
      deuda_acumulada,
      ultimo_pago
    } = properties

    // Determinar el color del estado de pago
    const getStatusColor = (estado) => {
      switch (estado) {
        case 'Al día': return '#10b981' // Verde
        case 'Con deuda': return '#f59e0b' // Amarillo
        case 'Moroso': return '#ef4444' // Rojo
        default: return '#6b7280' // Gris
      }
    }

    // Formatear fecha
    const formatDate = (dateString) => {
      if (!dateString) return 'Sin registro'
      const date = new Date(dateString)
      return date.toLocaleDateString('es-PE', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      })
    }

    // Formatear moneda
    const formatCurrency = (amount) => {
      return new Intl.NumberFormat('es-PE', {
        style: 'currency',
        currency: 'PEN',
        minimumFractionDigits: 0
      }).format(amount)
    }

    return `
      <div class="popup-content">
        <div class="popup-header">
          <h4>📍 ${direccion}</h4>
          <div class="codigo-catastral">${codigo_catastral}</div>
        </div>

        <div class="popup-body">
          <div class="popup-field">
            <span class="field-label">👤 Propietario</span>
            <span class="field-value">${propietario}</span>
          </div>

          <div class="popup-field">
            <span class="field-label">💳 Impuesto Anual</span>
            <span class="field-value">${formatCurrency(impuesto_predial_anual)}</span>
          </div>

          <div class="popup-field">
            <span class="field-label">⚡ Estado</span>
            <span class="field-value" style="
              color: white; 
              background: ${getStatusColor(estado_pago)}; 
              padding: 0.25rem 0.75rem; 
              border-radius: 20px; 
              font-size: 0.8rem; 
              font-weight: 700; 
              text-transform: uppercase; 
              letter-spacing: 0.5px;
            ">
              ${estado_pago}
            </span>
          </div>

          ${deuda_acumulada > 0 ? `
            <div class="popup-field debt-info">
              <span class="field-label">⚠️ Deuda Pendiente</span>
              <span class="field-value debt-amount">${formatCurrency(deuda_acumulada)}</span>
            </div>
          ` : ''}

          <div class="popup-field">
            <span class="field-label">📅 Último Pago</span>
            <span class="field-value">${formatDate(ultimo_pago)}</span>
          </div>
        </div>

        <div class="popup-footer">
          <button class="details-btn" onclick="window.dispatchEvent(new CustomEvent('viewPropertyDetails', {detail: '${codigo_catastral}'}))">
            Ver Detalles Completos
          </button>
        </div>
      </div>
    `
  }



  // Función para generar reporte de propiedad
  const generatePropertyReport = (codigoCatastral) => {
    const property = cadastralData.properties.find(p => 
      p.properties.codigo_catastral === codigoCatastral
    )
    
    if (!property) return null
    
    const props = property.properties
    
    return {
      // Información básica
      informacion_basica: {
        codigo_catastral: props.codigo_catastral,
        direccion: props.direccion,
        distrito: props.distrito,
        propietario: props.propietario || 'No disponible',
        documento_propietario: props.documento_propietario || 'No disponible'
      },
      
      // Características del predio
      caracteristicas: {
        area_terreno: props.area_terreno,
        area_construida: props.area_construida,
        frente: props.frente,
        fondo: props.fondo,
        uso_actual: props.uso_actual,
        zonificacion: props.zonificacion,
        año_construccion: props.año_construccion || 'No disponible',
        material_construccion: props.material_construccion || 'No disponible',
        estado_conservacion: props.estado_conservacion || 'No disponible',
        pisos: props.pisos || 'No disponible',
        dormitorios: props.dormitorios || 'No disponible',
        baños: props.baños || 'No disponible'
      },
      
      // Valuación
      valuacion: {
        valor_comercial: props.valor_comercial || 0,
        valor_terreno: props.valor_terreno || 0,
        valor_construccion: props.valor_construccion || 0,
        impuesto_predial: props.impuesto_predial || 0,
        impuesto_predial_anual: props.impuesto_predial_anual || 0,
        estado_pago: props.estado_pago || 'No disponible',
        deuda_acumulada: props.deuda_acumulada || 0,
        ultimo_pago: props.ultimo_pago || 'No disponible'
      },
      
      // Servicios
      servicios: props.servicios || {
        agua: false,
        desague: false,
        electricidad: false
      },
      
      // Metadatos
      metadatos: {
        fecha_actualizacion: props.fecha_actualizacion || new Date().toISOString()
      }
    }
  }

  // Estadísticas generales
  const getStatistics = () => {
    if (!cadastralData.properties.length) return null
    
    const props = cadastralData.properties.map(p => p.properties)
    
    // Estadísticas tributarias
    const alDia = props.filter(p => p.estado_pago === 'Al día').length
    const conDeuda = props.filter(p => p.estado_pago === 'Con deuda').length
    const morosos = props.filter(p => p.estado_pago === 'Moroso').length
    
    const totalDeuda = props.reduce((sum, p) => sum + (p.deuda_acumulada || 0), 0)
    const totalImpuestos = props.reduce((sum, p) => sum + (p.impuesto_predial_anual || 0), 0)
    
    return {
      total_propiedades: props.length,
      estados_pago: {
        al_dia: alDia,
        con_deuda: conDeuda,
        morosos: morosos,
        porcentaje_cumplimiento: ((alDia / props.length) * 100).toFixed(1)
      },
      financiero: {
        total_deuda_acumulada: totalDeuda,
        total_impuestos_anuales: totalImpuestos,
        recaudacion_potencial: totalImpuestos - totalDeuda
      },
      areas: {
        area_total_terreno: props.reduce((sum, p) => sum + p.area_terreno, 0),
        area_total_construida: props.reduce((sum, p) => sum + p.area_construida, 0),
        area_promedio_terreno: (props.reduce((sum, p) => sum + p.area_terreno, 0) / props.length).toFixed(2)
      }
    }
  }

  // Función para guardar registro catastral
  const savePropertyRegistration = (registrationData) => {
    try {
      // Generar ID único para el registro
      const registrationId = `reg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      
      const newRegistration = {
        id: registrationId,
        ...registrationData,
        fecha_creacion: new Date().toISOString(),
        estado: 'activo'
      }

      // Verificar si ya existe un registro para esta propiedad
      const existingIndex = cadastralData.registrations.findIndex(
        reg => reg.lote.codigo_catastral === registrationData.lote.codigo_catastral
      )

      if (existingIndex !== -1) {
        // Actualizar registro existente
        cadastralData.registrations[existingIndex] = {
          ...cadastralData.registrations[existingIndex],
          ...newRegistration,
          fecha_actualizacion: new Date().toISOString()
        }
      } else {
        // Agregar nuevo registro
        cadastralData.registrations.push(newRegistration)
      }

      // Guardar en localStorage para persistencia
      localStorage.setItem('cadastral_registrations', JSON.stringify(cadastralData.registrations))

      return newRegistration

    } catch (error) {
      throw error
    }
  }

  // Función para obtener registros de una propiedad
  const getPropertyRegistrations = (codigoCatastral) => {
    return cadastralData.registrations.filter(
      reg => reg.lote.codigo_catastral === codigoCatastral && reg.estado === 'activo'
    )
  }

  // Función para cargar registros desde localStorage
  const loadRegistrationsFromStorage = () => {
    try {
      const stored = localStorage.getItem('cadastral_registrations')
      if (stored) {
        cadastralData.registrations = JSON.parse(stored)
      }
    } catch (error) {
      cadastralData.registrations = []
    }
  }

  // Función para eliminar un registro
  const deletePropertyRegistration = (registrationId) => {
    try {
      const index = cadastralData.registrations.findIndex(reg => reg.id === registrationId)
      if (index !== -1) {
        cadastralData.registrations[index].estado = 'eliminado'
        cadastralData.registrations[index].fecha_eliminacion = new Date().toISOString()
        
        // Actualizar localStorage
        localStorage.setItem('cadastral_registrations', JSON.stringify(cadastralData.registrations))
        
        return true
      }
      return false
    } catch (error) {
      throw error
    }
  }

  // Función para obtener estadísticas de registros
  const getRegistrationStatistics = () => {
    const activeRegistrations = cadastralData.registrations.filter(reg => reg.estado === 'activo')
    
    if (activeRegistrations.length === 0) {
      return null
    }

    const totals = activeRegistrations.reduce((acc, reg) => {
      const registro = reg.registro
      return {
        total_viviendas: acc.total_viviendas + (registro.num_viviendas || 0),
        total_comercios: acc.total_comercios + (registro.num_comercios || 0),
        total_industrias: acc.total_industrias + (registro.num_industrias || 0),
        total_centros_educacion: acc.total_centros_educacion + (registro.num_centros_educacion || 0),
        total_centros_salud: acc.total_centros_salud + (registro.num_centros_salud || 0),
        total_espacios_religiosos: acc.total_espacios_religiosos + (registro.num_espacios_religiosos || 0),
        total_estacionamientos: acc.total_estacionamientos + (registro.num_estacionamientos || 0)
      }
    }, {
      total_viviendas: 0,
      total_comercios: 0,
      total_industrias: 0,
      total_centros_educacion: 0,
      total_centros_salud: 0,
      total_espacios_religiosos: 0,
      total_estacionamientos: 0
    })

    return {
      total_registros: activeRegistrations.length,
      ...totals,
      total_usos: Object.values(totals).reduce((sum, val) => sum + val, 0)
    }
  }

  // Cargar registros al inicializar
  loadRegistrationsFromStorage()

  return {
    // Estado reactivo
    cadastralData,
    
    // Funciones principales
    loadProperties,
    searchProperties,
    getPropertyDetails,
    generatePopupContent,
    generatePropertyReport,
    
    // Utilidades
    getStatistics,
    
    // Funciones de registro catastral
    savePropertyRegistration,
    getPropertyRegistrations,
    deletePropertyRegistration,
    getRegistrationStatistics,
    loadRegistrationsFromStorage
  }
}