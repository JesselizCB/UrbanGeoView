// Archivo de imágenes y assets
export { default as Logo } from './logo.svg'

// Funciones de utilidad para assets
export const getAssetUrl = (path) => {
  return new URL(path, import.meta.url).href
}

// Constantes de assets
export const ASSETS = {
  LOGO: '/src/assets/logo.svg',
  FAVICON: '/favicon.ico'
}

export default {
  Logo,
  getAssetUrl,
  ASSETS
}