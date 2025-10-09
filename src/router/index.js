import { createRouter, createWebHistory } from 'vue-router'
import Home from '@/views/Home.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    // {
    //   path: '/',
    //   name: 'home',
    //   component: Home,
    //   meta: {
    //     title: 'Inicio - UrbanGeoView'
    //   }
    // },
    {
      path: '/',
      name: 'mapa',
      component: () => import('@/views/Mapa.vue'),
      meta: {
        title: 'Mapa - UrbanGeoView'
      }
    },
    {
      path: '/estimaciones',
      name: 'estimaciones',
      component: () => import('@/views/Estimaciones.vue'),
      meta: {
        title: 'Estimaciones - UrbanGeoView'
      }
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/views/NotFound.vue'),
      meta: {
        title: 'Página no encontrada - UrbanGeoView'
      }
    }
  ]
})

// Cambiar el título de la página basado en la ruta
router.beforeEach((to, from, next) => {
  document.title = to.meta.title || 'UrbanGeoView'
  next()
})

export default router