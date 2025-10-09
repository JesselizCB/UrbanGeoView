<template>
  <div class="not-found">
    <div class="not-found-content">
      <div class="error-icon">🗺️</div>
      <h1>404 - Página no encontrada</h1>
      <p class="error-message">
        Lo sentimos, la página que estás buscando no existe o ha sido movida.
      </p>
      <p class="error-suggestion">
        Puede que hayas escrito mal la dirección o que la página haya sido eliminada.
      </p>
      
      <div class="action-buttons">
        <RouterLink to="/" class="btn btn-primary">
          Volver al Inicio
        </RouterLink>
        <button class="btn btn-secondary" @click="goBack">
          Página Anterior
        </button>
      </div>

      <div class="helpful-links">
        <h3>Enlaces útiles:</h3>
        <ul>
          <li><RouterLink to="/">Página Principal</RouterLink></li>
          <li><RouterLink to="/mapa">Mapa Interactivo</RouterLink></li>
          <li><RouterLink to="/acerca">Acerca de UrbanGeoView</RouterLink></li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script setup>
import { RouterLink } from 'vue-router'

const goBack = () => {
  if (window.history.length > 1) {
    window.history.back()
  } else {
    // Si no hay historial, redirigir al inicio
    window.location.href = '/'
  }
}
</script>

<style lang="scss" scoped>
.not-found {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 60vh;
  padding: 2rem 1rem;
}

.not-found-content {
  text-align: center;
  max-width: 600px;
  margin: 0 auto;
}

.error-icon {
  font-size: 5rem;
  margin-bottom: 2rem;
  opacity: 0.7;
}

h1 {
  font-size: 2.5rem;
  font-weight: 700;
  margin: 0 0 1.5rem 0;
  color: var(--color-heading);

  @media (max-width: 768px) {
    font-size: 2rem;
  }
}

.error-message {
  font-size: 1.2rem;
  color: var(--color-text);
  margin: 0 0 1rem 0;
  line-height: 1.6;
}

.error-suggestion {
  font-size: 1rem;
  color: var(--color-text-light);
  margin: 0 0 2rem 0;
  line-height: 1.6;
}

.action-buttons {
  display: flex;
  gap: 1rem;
  justify-content: center;
  margin-bottom: 3rem;
  flex-wrap: wrap;
}

.btn {
  display: inline-block;
  padding: 0.75rem 2rem;
  border-radius: 8px;
  text-decoration: none;
  font-weight: 600;
  border: 2px solid transparent;
  cursor: pointer;
  transition: all 0.3s ease;

  &.btn-primary {
    background: var(--color-brand);
    color: white;

    &:hover {
      background: var(--color-brand-dark);
      transform: translateY(-2px);
    }
  }

  &.btn-secondary {
    background: transparent;
    color: var(--color-brand);
    border-color: var(--color-brand);

    &:hover {
      background: var(--color-brand);
      color: white;
      transform: translateY(-2px);
    }
  }
}

.helpful-links {
  background: var(--color-background-soft);
  padding: 2rem;
  border-radius: 12px;
  text-align: left;

  h3 {
    font-size: 1.2rem;
    font-weight: 600;
    margin: 0 0 1rem 0;
    color: var(--color-heading);
    text-align: center;
  }

  ul {
    list-style: none;
    padding: 0;
    margin: 0;
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 0.75rem;

    @media (max-width: 480px) {
      grid-template-columns: 1fr;
    }
  }

  li {
    text-align: center;

    a {
      display: block;
      padding: 0.75rem;
      color: var(--color-brand);
      text-decoration: none;
      border-radius: 6px;
      transition: all 0.3s ease;

      &:hover {
        background: var(--color-brand);
        color: white;
        transform: translateY(-2px);
      }
    }
  }
}
</style>