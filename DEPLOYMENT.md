# Guía de Despliegue - UrbanGeoView

## 🚀 Despliegue en Producción

### Requisitos Previos

1. **Configuración CORS en el Servidor S3** (`3.85.226.202:8080`)
   El administrador debe configurar:
   ```json
   {
     "AllowedHeaders": ["*"],
     "AllowedMethods": ["PUT", "GET", "HEAD", "POST", "OPTIONS"],
     "AllowedOrigins": ["*", "https://tu-dominio.com"],
     "ExposeHeaders": ["ETag"],
     "MaxAgeSeconds": 3000
   }
   ```

2. **Headers CORS para OPTIONS**
   El servidor debe devolver estos headers en respuestas OPTIONS:
   ```
   Access-Control-Allow-Origin: *
   Access-Control-Allow-Methods: POST, GET, PUT, HEAD, OPTIONS
   Access-Control-Allow-Headers: Content-Type
   ```

### Comandos de Build

#### Para Desarrollo (con proxy)
```bash
npm run dev
```

#### Para Producción
```bash
# Build para producción
npm run build:prod

# Los archivos generados estarán en ./dist/
```

### Variables de Entorno

#### Desarrollo (`.env.development`)
```env
VITE_S3_API_URL=http://3.85.226.202:8080
VITE_USE_PROXY=true
```

#### Producción (`.env.production`)
```env
VITE_S3_API_URL=http://3.85.226.202:8080
VITE_USE_PROXY=false
```

### Opciones de Despliegue

#### Opción 1: Servidor Web Simple (Nginx/Apache)
- Construir: `npm run build:prod`
- Subir contenido de `./dist/` al servidor web
- Configurar rutas SPA (todas las rutas → `index.html`)

#### Opción 2: Servicios Cloud
- **Vercel/Netlify**: Deploy automático desde Git
- **AWS S3 + CloudFront**: Hosting estático
- **Firebase Hosting**: Hosting con CDN

#### Opción 3: Docker
```dockerfile
FROM nginx:alpine
COPY dist/ /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
```

### Configuración Nginx (ejemplo)
```nginx
server {
    listen 80;
    server_name tu-dominio.com;
    root /var/www/urbangeoview;
    index index.html;

    # Configuración SPA
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Headers de seguridad
    add_header X-Frame-Options DENY;
    add_header X-Content-Type-Options nosniff;
}
```

### Verificación Post-Despliegue

1. **Verificar URLs de API**
   - Estimaciones: `https://wc7ncqo4q3.execute-api.us-east-1.amazonaws.com/dev/estimaciones/`
   - S3: `http://3.85.226.202:8080`

2. **Probar Funcionalidades**
   - ✅ Visualización de mapas
   - ✅ Creación de estimaciones
   - ✅ Subida de imágenes S3
   - ✅ Navegación entre rutas

3. **Revisar Console del Navegador**
   - No debe haber errores CORS
   - Verificar logs de configuración S3

### Problemas Comunes

#### Error CORS en Producción
- **Causa**: Servidor S3 no configurado correctamente
- **Solución**: Contactar administrador para configurar headers CORS

#### Rutas 404 en SPA
- **Causa**: Servidor web no configurado para SPA
- **Solución**: Configurar todas las rutas para servir `index.html`

#### Variables de Entorno no Cargadas
- **Causa**: Archivo `.env.production` no existe
- **Solución**: Crear archivo con variables correctas

### ⚠️ API de Estimaciones Requerida

**PROBLEMA ACTUAL**: La URL de la API de Estimaciones no es válida:
```
❌ https://wc7ncqo4q3.execute-api.us-east-1.amazonaws.com/dev/estimaciones/
```

**SOLUCIÓN TEMPORAL**: La aplicación usa modo simulación automáticamente.

**ACCIÓN REQUERIDA**: El administrador debe proporcionar la URL correcta de AWS API Gateway que incluya estos endpoints:

#### Endpoints Requeridos:
```bash
POST /estimaciones/crear      # Crear nueva estimación
GET  /estimaciones/listar     # Listar todas las estimaciones  
POST /estimaciones/buscar     # Buscar estimación por ID
PUT  /estimaciones/modificar  # Modificar estimación existente
DELETE /estimaciones/eliminar # Eliminar estimación
```

#### Configuración en Variables de Entorno:
```env
# Desarrollo
VITE_ESTIMACIONES_API_URL=https://[REAL-API-ID].execute-api.us-east-1.amazonaws.com/dev/estimaciones
VITE_USE_ESTIMACIONES_SIMULATION=false

# Producción  
VITE_ESTIMACIONES_API_URL=https://[REAL-API-ID].execute-api.us-east-1.amazonaws.com/prod/estimaciones
VITE_USE_ESTIMACIONES_SIMULATION=false
```

#### Verificación de API:
```bash
# Test que debe funcionar cuando la API esté disponible
curl -X GET "https://[REAL-API-URL]/estimaciones/listar"
# Respuesta esperada: {"num_reg": X, "estimaciones": [...]}
```

### Contacto

Para problemas de configuración:
- **Servidor S3**: `3.85.226.202:8080` (CORS configurado ✅)
- **API Gateway**: Proporcionar URL real de AWS Lambda functions
- **AWS S3 bucket**: `muni-catastro-piloto-jc` (funcionando ✅)