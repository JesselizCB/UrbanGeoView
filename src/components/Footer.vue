<template>
  <footer class="footer">
    <div class="footer-container">
      <div class="footer-content">
        <div class="footer-section">
          <div class="footer-logo">
            <img src="/favicon.svg" alt="UrbanGeoView Logo" class="footer-logo-img">
            <h3>UrbanGeoView</h3>
          </div>
          <p>Visualización y análisis de datos geoespaciales urbanos para un mejor entendimiento de nuestras ciudades.</p>
        </div>
        


        <div class="footer-section">
          <h4>Contacto</h4>
          <p>Email: info@urbangeoview.com</p>
          <p>Teléfono: +1 (555) 123-4567</p>
        </div>
      </div>
      
      <div class="footer-bottom">
        <p>&copy; {{ currentYear }} UrbanGeoView. Todos los derechos reservados.</p>
      </div>
    </div>
  </footer>
</template>

<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'

const currentYear = computed(() => new Date().getFullYear())
</script>

<style lang="scss" scoped>
.footer {
  background: var(--color-background-mute);
  border-top: 1px solid var(--color-border);
  margin-top: auto;
}

.footer-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem 1rem 1rem;
}

.footer-content {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr;
  gap: 2rem;
  margin-bottom: 2rem;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 1.5rem;
  }
}

.footer-section {
  h3, h4 {
    margin: 0 0 1rem 0;
    color: var(--color-heading);
  }

  h3 {
    font-size: 1.25rem;
  }

  h4 {
    font-size: 1rem;
  }

  p {
    margin: 0 0 0.5rem 0;
    color: var(--color-text-light);
    line-height: 1.6;
  }
}

.footer-logo {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 1rem;

  .footer-logo-img {
    width: 32px;
    height: 32px;
    object-fit: contain;
  }

  h3 {
    margin: 0;
  }
}

.footer-links {
  list-style: none;
  padding: 0;
  margin: 0;

  li {
    margin-bottom: 0.5rem;
  }

  a {
    color: var(--color-text-light);
    text-decoration: none;
    transition: color 0.3s ease;

    &:hover {
      color: var(--color-brand);
    }
  }
}

.footer-bottom {
  border-top: 1px solid var(--color-border);
  padding-top: 1rem;
  text-align: center;

  p {
    margin: 0;
    color: var(--color-text-light);
    font-size: 0.9rem;
  }
}
</style>