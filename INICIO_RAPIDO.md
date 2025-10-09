# 🚀 Guía de Inicio Rápido - UrbanGeoView

## ⚡ Instalación Rápida (Recomendado)

Si quieres tener todo funcionando en 5 minutos:

```bash
# 1. Clona el repositorio
git clone https://github.com/san-miguel-municipality/urbangeoview.git
cd urbangeoview

# 2. Instalación completa automática
npm run setup

# 3. Iniciar desarrollo
npm run fullstack:dev
```

¡Listo! Ve a:
- **Frontend**: http://localhost:3000
- **API**: http://localhost:3001/health

## 📋 Requisitos Previos

- **Node.js** v16+ ([descargar](https://nodejs.org/))
- **PostgreSQL** v12+ con **PostGIS** v3.0+

### Instalación de PostgreSQL + PostGIS

#### Ubuntu/Debian:
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib postgis postgresql-postgis
```

#### macOS (Homebrew):
```bash
brew install postgresql postgis
```

#### Windows:
1. Descargar [PostgreSQL](https://www.postgresql.org/download/windows/)
2. Descargar [PostGIS](https://postgis.net/windows_downloads/)

## 🔧 Configuración Manual (Paso a Paso)

### 1. Preparar la Base de Datos

```bash
# Crear usuario postgres (si es necesario)
sudo -u postgres createuser --interactive

# Crear base de datos
sudo -u postgres createdb catastro_san_miguel

# Habilitar PostGIS
sudo -u postgres psql catastro_san_miguel -c "CREATE EXTENSION postgis;"
```

### 2. Configurar Variables de Entorno

```bash
# Frontend (.env.local)
cp .env.local.example .env.local

# Backend (backend/.env)
cd backend
cp .env.example .env

# Editar backend/.env con tus credenciales:
DATABASE_URL=postgresql://postgres:password@localhost:5432/catastro_san_miguel
```

### 3. Instalar Dependencias

```bash
# Frontend
npm install

# Backend
cd backend && npm install
```

### 4. Configurar Base de Datos

```bash
# Desde la raíz del proyecto
npm run backend:setup-data
```

### 5. Iniciar Desarrollo

```bash
# Opción 1: Todo junto
npm run fullstack:dev

# Opción 2: Por separado
# Terminal 1
npm run dev

# Terminal 2
npm run backend:dev
```

## 🎯 Verificación de Instalación

### 1. Health Check del Backend
```bash
curl http://localhost:3001/health
```

Respuesta esperada:
```json
{
  "status": "OK",
  "timestamp": "2023-10-01T12:00:00.000Z",
  "service": "UrbanGeoView API",
  "version": "1.0.0"
}
```

### 2. Probar API con Datos de Ejemplo
```bash
# Buscar propiedades
curl "http://localhost:3001/api/cadastral/search?q=La Marina&type=direccion"

# Obtener detalles de una propiedad
curl "http://localhost:3001/api/cadastral/property/150131001001"
```

### 3. Verificar Frontend
Ve a http://localhost:3000 y verifica:
- ✅ La página de inicio carga correctamente
- ✅ El menú de navegación funciona
- ✅ La página de mapas muestra el mapa de San Miguel
- ✅ La búsqueda de propiedades devuelve resultados

## 📊 Datos de Ejemplo Incluidos

El sistema viene con 10 propiedades de ejemplo para San Miguel:

| Código Catastral | Dirección | Tipo | Propietario |
|------------------|-----------|------|-------------|
| 150131001001 | Av. La Marina 2000 | Vivienda | Juan Carlos Pérez García |
| 150131002001 | Av. Universitaria 1850 | Vivienda | María Elena Rodríguez López |
| 150131003001 | Av. Bolívar 745 | Comercial | Carlos Alberto Mendoza Silva |
| 150131004001 | Calle Las Begonias 123 | Vivienda | Ana Patricia Vásquez Morales |
| 150131005001 | Av. Gregorio Escobedo 890 | Industrial | Roberto Chávez Huamán |

## 🛠️ Scripts Disponibles

### Frontend
```bash
npm run dev              # Desarrollo
npm run build            # Construcción para producción
npm run preview          # Vista previa de producción
npm run lint             # Linter
npm run format           # Formatear código
```

### Backend
```bash
npm run backend:dev      # Desarrollo con nodemon
npm run backend:start    # Producción
npm run backend:setup    # Configurar DB sin datos
npm run backend:setup-data # Configurar DB con datos
```

### Fullstack
```bash
npm run fullstack:dev    # Frontend + Backend juntos
npm run setup           # Instalación completa automática
```

## 🚨 Solución de Problemas Comunes

### Error: "PostgreSQL no está ejecutándose"
```bash
# Ubuntu/Debian
sudo systemctl start postgresql
sudo systemctl enable postgresql

# macOS
brew services start postgresql

# Windows
# Usar Services.msc para iniciar PostgreSQL
```

### Error: "PostGIS no está instalado"
```bash
# Ubuntu/Debian
sudo apt install postgis postgresql-postgis

# Verificar instalación
sudo -u postgres psql -c "SELECT PostGIS_Version();"
```

### Error: "Puerto 3000/3001 ya está en uso"
```bash
# Cambiar puertos en:
# Frontend: vite.config.js
# Backend: backend/.env (PORT=3002)
```

### Error: "No se puede conectar a la base de datos"
```bash
# Verificar PostgreSQL esté ejecutándose
sudo systemctl status postgresql

# Verificar credenciales en backend/.env
# Crear base de datos manualmente si es necesario
sudo -u postgres createdb catastro_san_miguel
```

### Error de permisos en PostgreSQL
```bash
# Crear usuario y dar permisos
sudo -u postgres psql
CREATE USER tu_usuario WITH ENCRYPTED PASSWORD 'tu_password';
GRANT ALL PRIVILEGES ON DATABASE catastro_san_miguel TO tu_usuario;
ALTER USER tu_usuario CREATEDB;
```

## 📱 Probar en Dispositivos Móviles

El frontend es completamente responsivo. Para probar en dispositivos móviles:

```bash
# Obtener IP local
ifconfig | grep "inet " | grep -v 127.0.0.1

# Usar la IP en lugar de localhost
# Ejemplo: http://192.168.1.100:3000
```

## 🔄 Actualizar el Sistema

```bash
# Actualizar código
git pull origin main

# Actualizar dependencias
npm install
cd backend && npm install

# Actualizar base de datos (si hay cambios)
npm run backend:setup
```

## 📞 Obtener Ayuda

### Documentación Completa
- [README principal](README.md) - Documentación completa
- [API Backend](docs/API_BACKEND.md) - Documentación de la API
- [Manual de Usuario](docs/MANUAL_USUARIO.md) - Guía de uso

### Soporte Técnico
- **Email**: sistemas@sanmiguel.gob.pe
- **Issues**: [GitHub Issues](https://github.com/san-miguel-municipality/urbangeoview/issues)
- **Discord**: [Servidor de la comunidad](https://discord.gg/urbangeoview)

### Recursos Útiles
- [Documentación de Vue.js 3](https://vuejs.org/)
- [Documentación de Leaflet](https://leafletjs.com/)
- [Documentación de PostGIS](https://postgis.net/documentation/)
- [Tutorial de Express.js](https://expressjs.com/)

---

## ✅ Lista de Verificación Final

Antes de comenzar a desarrollar, asegúrate de que:

- [ ] PostgreSQL está ejecutándose
- [ ] PostGIS está instalado y habilitado
- [ ] Las dependencias npm están instaladas
- [ ] Las variables de entorno están configuradas
- [ ] La base de datos tiene datos de ejemplo
- [ ] El backend responde en http://localhost:3001/health
- [ ] El frontend carga en http://localhost:3000
- [ ] Los mapas se visualizan correctamente
- [ ] La búsqueda devuelve resultados

¡Perfecto! Ya tienes UrbanGeoView funcionando completamente. 🎉

---

*¿Necesitas ayuda? No dudes en contactarnos o abrir un issue en GitHub.*