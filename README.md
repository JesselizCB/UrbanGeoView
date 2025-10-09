# 🏛️ UrbanGeoView - Sistema Catastral San Miguel

Sistema integral de gestión catastral para la **Municipalidad de San Miguel, Lima** con datos reales de **ArcGIS*## 🛮️ Scripts Disponibles

### Desarrollo
- `npm run dev` - Inicia el servidor de desarrollo (puerto 5173)
- `npm run build` - Construye la aplicación para producción
- `npm run preview` - Previsualiza la aplicación construida
- `npm run lint` - Ejecuta ESLint para análisis de códigoión GIS avanzada.

## � Características Principales

### 🗺️ Integración ArcGIS Real
- **Datos en Tiempo Real**: Conexión directa con el servicio ArcGIS de San Miguel
- **Sin Backend Requerido**: Arquitectura simplificada frontend + ArcGIS
- **URL del Servicio**: `https://services9.arcgis.com/yVH6oxa3v3XGZRFn/arcgis/rest/services/Map_SM/FeatureServer`
- **Capas Disponibles**: Lotes (1), Manzanas (2), Sectores (3), Distrito (4)





### 🗺️ Sistema de Mapas Interactivos
- **Visualización Leaflet**: Mapas interactivos con datos catastrales reales
- **Capas Catastrales**: Visualización de propiedades con popups informativos
- **Interacción Directa**: Click en propiedades para ver detalles completos
- **Modal de Detalles**: Vista completa de información catastral
- **Herramientas de Navegación**: Zoom, pan y selección de propiedades

### � Información Catastral Completa
- **Datos Calculados**: Zonificación, valuación y características automáticas
- **Información Tributaria**: Impuestos prediales y estados de pago
- **Detalles de Construcción**: Áreas, materiales y estado de conservación
- **Servicios Básicos**: Agua, desagüe, electricidad disponibles
- **Exportación de Datos**: Descarga de información en formato JSON

## 🛠️ Tecnologías Utilizadas

### Frontend
- **Vue.js 3** - Framework JavaScript reactivo con Composition API
- **Vite** - Herramienta de desarrollo rápida y optimizada
- **Vue Router 4** - Enrutamiento SPA para navegación
- **Leaflet** - Biblioteca de mapas interactivos open source
- **Axios** - Cliente HTTP para consumo de ArcGIS
- **SCSS** - Preprocesador CSS para estilos avanzados

### Servicios Externos
- **ArcGIS REST Services** - Datos catastrales reales de San Miguel
- **OpenStreetMap** - Tiles base para mapas
- **ArcGIS World Imagery** - Vista satelital de respaldo

## � Requerimientos del Frontend para el Mapa Catastral

### 📍 Configuración de Leaflet

El frontend necesita las siguientes configuraciones para mostrar el mapa correctamente:

#### Dependencias requeridas:
```json
{
  "leaflet": "^1.9.4",
  "axios": "^1.6.0"
}
```

#### Configuración del composable `useCadastralData.js`:
```javascript
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api'
// Ahora usa datos reales de ArcGIS - no requiere configuración
```

#### Configuración del composable `useLeafletMap.js`:
```javascript
// Configuración del mapa centrado en San Miguel
const DEFAULT_CONFIG = {
  center: [-12.0776, -77.0865], // Coordenadas de San Miguel
  zoom: 15,
  minZoom: 10,
  maxZoom: 19
}

// Capas base necesarias
const TILE_LAYERS = {
  osm: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
  satellite: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
}
```

### 📊 Datos de Propiedades Calculados

El sistema calcula automáticamente la información catastral:

#### Información Calculada Automáticamente:
```javascript
{
  // Datos básicos de ArcGIS
  codigo_catastral: string,
  area_terreno: number,
  direccion: string,
  
  // Cálculos automáticos
  zonificacion: 'RDM' | 'RDB' | 'RDA' | 'CV' | 'CI',
  area_construida: number,      // 60-90% del área de terreno
  valor_terreno: number,        // S/1,200 por m²
  valor_construccion: number,   // S/800-1,200 por m²
  impuesto_predial: number,     // 0.2-1% del valor total
  servicios_basicos: boolean[]  // Agua, desagüe, electricidad
}
```

#### Variables de Entorno (Opcionales):
```env
# Configuración del mapa (valores por defecto)
VITE_DEFAULT_LAT=-12.0776
VITE_DEFAULT_LNG=-77.0865
VITE_DEFAULT_ZOOM=15
```

## 📦 Instalación y Configuración

### 1. **Preparación del Entorno**
```bash
# Clonar el repositorio
git clone https://github.com/tu-usuario/urban-geo-view.git
cd urban-geo-view

# Instalar dependencias
npm install
```

### 2. **Iniciar el Sistema**
```bash
# Modo desarrollo
npm run dev

# El sistema estará disponible en:
# http://localhost:5173
```

### 3. **Construir para Producción**
```bash
# Generar archivos optimizados
npm run build

# Previsualizar la construcción
npm run preview
```

### 4. **Verificar que Funciona**
- ✅ Mapa de San Miguel se carga correctamente
- ✅ Propiedades se muestran al hacer zoom
- ✅ Click en propiedades abre modal con detalles
- ✅ Información catastral se calcula automáticamente

## 🛠️ Scripts Disponibles

### Desarrollo
- `npm run dev` - Inicia el servidor de desarrollo (puerto 5173)
- `npm run build` - Construye la aplicación para producción
- `npm run preview` - Previsualiza la aplicación construida
- `npm run lint` - Ejecuta ESLint para análisis de código

## 📁 Estructura del Proyecto

```
UrbanGeoView/
├── src/
│   ├── assets/
│   │   └── styles/              # Estilos SCSS globales
│   ├── components/
│   │   ├── Header.vue           # Navegación principal
│   │   ├── Footer.vue           # Pie de página
│   │   └── PropertyDetailsModal.vue # Modal de detalles
│   ├── composables/
│   │   ├── useCadastralData.js  # Conexión con ArcGIS
│   │   └── useLeafletMap.js     # Lógica del mapa
│   ├── router/
│   │   └── index.js             # Configuración de rutas
│   ├── views/
│   │   ├── Home.vue             # Página principal
│   │   ├── Mapa.vue             # Vista del mapa catastral
│   │   └── NotFound.vue         # Página 404
│   ├── App.vue                  # Componente raíz
│   └── main.js                  # Punto de entrada
├── public/
│   └── favicon.ico              # Icono de la aplicación
├── package.json
├── vite.config.js               # Configuración de Vite
├── .gitignore
└── README.md                    # Este archivo
```

## 🌐 Conectividad ArcGIS

### Servicio de Datos en Tiempo Real

El sistema se conecta directamente al **ArcGIS FeatureServer** de San Miguel:

#### Endpoints Principales:
```javascript
// Servicio base
const BASE_URL = 'https://services9.arcgis.com/yVH6oxa3v3XGZRFn/arcgis/rest/services/Map_SM/FeatureServer'

// Capas disponibles
const LAYERS = {
  LOTES: '/1/query',      // Propiedades catastrales
  MANZANAS: '/2/query',   // Manzanas urbanas
  SECTORES: '/3/query',   // Sectores catastrales
  DISTRITO: '/4/query'    // Límite distrital
}
```

#### Datos de Ejemplo Incluidos
El sistema incluye **10 propiedades de ejemplo** en San Miguel:
- 5 viviendas residenciales
- 2 locales comerciales  
- 1 edificio de oficinas
- 1 casa quinta
- 1 minimarket

**Coordenadas de cobertura:** 
- Latitud: -12.0745 a -12.0790
- Longitud: -77.0905 a -77.0845

## 🎯 Funcionalidades Implementadas

### ✅ Sistema Completo y Funcional
- [x] **Mapas interactivos** con Leaflet y datos reales de ArcGIS
- [x] **Visualización de propiedades** con polígonos catastrales
- [x] **Popups informativos** con datos básicos de propiedades
- [x] **Modal de detalles completos** con información calculada
- [x] **Cálculos automáticos** de valores y características
- [x] **Sistema responsivo** optimizado para desktop y móvil
- [x] **Interfaz simplificada** centrada en la interacción directa
- [x] **Datos reales** del servicio ArcGIS de San Miguel

### 🔄 Mejoras Futuras
- [ ] **Autenticación de usuarios** municipales
- [ ] **Herramientas de medición** de áreas y distancias
- [ ] **Reportes PDF** de propiedades
- [ ] **Búsqueda avanzada** por criterios múltiples
- [ ] **Capas adicionales** (vías, servicios, zonificación)

## 🚀 Despliegue en Producción

### Variables de Entorno (Opcionales)
```env
# Configuración del mapa
VITE_DEFAULT_LAT=-12.0776
VITE_DEFAULT_LNG=-77.0865
VITE_DEFAULT_ZOOM=15
VITE_ENVIRONMENT=production
```

### Construcción y Despliegue
```bash
# Construir aplicación optimizada
npm run build

# Los archivos estarán en la carpeta dist/
# Subir a cualquier servidor web estático
```

### Servidores Compatibles
- **Netlify** - Despliegue automático desde Git
- **Vercel** - Optimizado para aplicaciones Vue
- **GitHub Pages** - Hosting gratuito
- **Apache/Nginx** - Servidores web tradicionales

## 🔍 Cómo Usar el Sistema

### Visualizar Propiedades
1. **Abrir la aplicación** en `localhost:5173`
2. **Navegar al mapa** desde el menú principal
3. **Hacer zoom** en áreas de San Miguel
4. **Click en propiedades** para ver detalles

### Ejemplos de Código

#### Cargar Propiedades desde ArcGIS
```javascript
// En useCadastralData.js
const loadPropertiesFromArcGIS = async (bounds) => {
  const response = await axios.get(`${ARCGIS_URL}/1/query`, {
    params: {
      where: '1=1',
      geometry: `${bounds.southwest.lng},${bounds.southwest.lat},${bounds.northeast.lng},${bounds.northeast.lat}`,
      geometryType: 'esriGeometryEnvelope',
      outFields: '*',
      returnGeometry: true,
      f: 'geojson'
    }
  })
  return response.data
}
```

#### Calcular Información Catastral
```javascript
// Cálculos automáticos en el frontend
const calculatePropertyDetails = (feature) => {
  const area = feature.properties.SHAPE_Area || 250
  const codigo = feature.properties.OBJECTID?.toString() || 'N/A'
  
  return {
    codigo_catastral: `150131${codigo.padStart(6, '0')}`,
    area_terreno: area,
    area_construida: area * 0.7, // 70% del terreno
    valor_terreno: area * 1200,   // S/1,200 por m²
    impuesto_predial: (area * 1200 * 0.005) // 0.5% del valor
  }
}
```

## 🛡️ Consideraciones de Seguridad

### API Backend
- **Helmet.js** para headers de seguridad HTTP
- **CORS** configurado para dominios específicos
- **Validación** de parámetros de entrada
- **Rate limiting** recomendado para producción
- **HTTPS** obligatorio en producción

### Base de Datos
- **Conexiones SSL** para PostgreSQL en producción
- **Índices espaciales** para consultas geoespaciales optimizadas
- **Backup automático** de datos catastrales críticos
- **Roles de usuario** con permisos específicos

## 📊 Rendimiento

### Optimizaciones Implementadas
- **Lazy loading** de componentes Vue
- **Consultas eficientes** a ArcGIS con limitación geográfica
- **Caché del navegador** para tiles de mapas
- **Cálculos frontend** para evitar llamadas innecesarias
- **Compresión Vite** en archivos de producción

### Métricas Objetivo
- **Tiempo de carga inicial:** < 2 segundos
- **Consulta ArcGIS:** < 1 segundo
- **Renderizado de propiedades:** < 500ms
- **Interacción de mapa:** Tiempo real

## 🧪 Testing

### Testing Recomendado
```bash
# Instalar dependencias de testing
npm install --save-dev @vue/test-utils vitest jsdom

# Ejecutar tests unitarios
npm run test

# Testing de componentes
npm run test:components
```

### Tests Manuales
- ✅ Verificar carga del mapa de San Miguel
- ✅ Comprobar visualización de propiedades al hacer zoom
- ✅ Probar click en propiedades y modal de detalles
- ✅ Validar cálculos automáticos de valores

## 🤝 Contribución

### Guía para Contribuir
1. **Fork** el proyecto desde GitHub
2. **Crea** una rama para tu funcionalidad (`git checkout -b feature/nueva-funcionalidad`)
3. **Realiza** cambios siguiendo las convenciones de código
4. **Ejecuta** tests y verifica que pasen
5. **Commit** con mensajes descriptivos (`git commit -m 'feat: agregar búsqueda por coordenadas'`)
6. **Push** a tu rama (`git push origin feature/nueva-funcionalidad`)
7. **Abre** un Pull Request con descripción detallada

### Convenciones de Código
- **ESLint + Prettier** para formateo automático
- **Conventional Commits** para mensajes de commit
- **Vue 3 Composition API** para nuevos componentes
- **SCSS** para estilos (evitar CSS en línea)
- **JSDoc** para documentación de funciones

## 📄 Licencia

Este proyecto está desarrollado para la **Municipalidad de San Miguel, Lima** bajo los términos de software libre para uso gubernamental.

## 👥 Equipo de Desarrollo

### Desarrolladores
- **Sistema Catastral** - *Desarrollo Vue.js 3 + ArcGIS* - Municipalidad de San Miguel
- **GIS y Mapas** - *Especialista en datos geoespaciales y Leaflet*
- **Frontend** - *Arquitectura moderna sin backend*

### Contacto Oficial
- **Municipalidad de San Miguel**
- **Área de Catastro y Planeamiento Urbano**  
- **Email:** catastro@munisanmiguel.gob.pe
- **Teléfono:** (01) 566-0300
- **Dirección:** Av. La Marina 2355, San Miguel, Lima

## 📚 Recursos Adicionales

### Enlaces Útiles
- **[ArcGIS REST API](https://developers.arcgis.com/rest/)** - Documentación oficial
- **[Leaflet Documentation](https://leafletjs.com/reference.html)** - Guía de mapas
- **[Vue.js 3 Guide](https://vuejs.org/guide/)** - Framework frontend
- **[Vite Documentation](https://vitejs.dev/guide/)** - Herramientas de desarrollo

### Datos de Contacto ArcGIS
- **Servidor:** `services9.arcgis.com`
- **Organización:** `yVH6oxa3v3XGZRFn`
- **Servicio:** `Map_SM`
- **Tipo:** `FeatureServer`

---

🏛️ **Proyecto oficial de la Municipalidad de San Miguel, Lima - Perú**  
📅 **Actualizado en Octubre 2025**  
⭐ **Sistema catastral con datos reales de ArcGIS**