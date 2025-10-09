<template>
  <div class="home">
    <section class="hero">
      <div class="hero-content">
        <h1 class="hero-title">UrbanGeoView</h1>
        <p class="hero-subtitle">
          Visualización y análisis de datos geoespaciales urbanos
        </p>
        <p class="hero-description">
          Explora, analiza y comprende mejor los patrones urbanos con nuestra plataforma 
          de visualización geoespacial interactiva.
        </p>
        <div class="hero-actions">
          <RouterLink to="/mapa" class="btn btn-primary">
            Ver Mapa Interactivo
          </RouterLink>
          <RouterLink to="/mapa" class="btn btn-secondary">
            Ver Mapa Catastral
          </RouterLink>
        </div>
      </div>
    </section>

    <section class="features">
      <div class="features-container">
        <h2 class="section-title">Características Principales</h2>
        <div class="features-grid">
          <div class="feature-card">
            <div class="feature-icon">🗺️</div>
            <h3>Mapas Interactivos</h3>
            <p>Visualiza datos geoespaciales en mapas interactivos con múltiples capas y estilos.</p>
          </div>
          
          <div class="feature-card">
            <div class="feature-icon">📊</div>
            <h3>Análisis de Datos</h3>
            <p>Herramientas avanzadas para análisis estadístico y temporal de datos urbanos.</p>
          </div>
          
          <div class="feature-card">
            <div class="feature-icon">🏙️</div>
            <h3>Sistema Catastral</h3>
            <p>Gestión completa de información catastral municipal.</p>
          </div>
          
          <div class="feature-card">
            <div class="feature-icon">📱</div>
            <h3>Diseño Responsivo</h3>
            <p>Interfaz optimizada para dispositivos móviles y escritorio.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="getting-started">
      <div class="getting-started-container">
        <h2 class="section-title">Comenzar</h2>
        <div class="steps">
          <div class="step">
            <div class="step-number">1</div>
            <h3>Explora el Mapa</h3>
            <p>Comienza navegando por el mapa interactivo para familiarizarte con la interfaz.</p>
          </div>
          
          <div class="step">
            <div class="step-number">2</div>
            <h3>Explora Propiedades</h3>
            <p>Busca y visualiza propiedades catastrales en el mapa interactivo.</p>
          </div>
          
          <div class="step">
            <div class="step-number">3</div>
            <h3>Analiza y Visualiza</h3>
            <p>Utiliza las herramientas de análisis para obtener insights de los datos.</p>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { RouterLink } from 'vue-router'
</script>

<style lang="scss" scoped>
.home {
  width: 100%;
}

.hero {
  background: linear-gradient(135deg, var(--color-brand) 0%, var(--color-brand-dark) 100%);
  color: white;
  padding: 4rem 1rem;
  text-align: center;
  margin-bottom: 4rem;
}

.hero-content {
  max-width: 800px;
  margin: 0 auto;
}

.hero-title {
  font-size: 3.5rem;
  font-weight: 700;
  margin: 0 0 1rem 0;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);

  @media (max-width: 768px) {
    font-size: 2.5rem;
  }
}

.hero-subtitle {
  font-size: 1.5rem;
  font-weight: 300;
  margin: 0 0 1.5rem 0;
  opacity: 0.9;

  @media (max-width: 768px) {
    font-size: 1.2rem;
  }
}

.hero-description {
  font-size: 1.1rem;
  line-height: 1.6;
  margin: 0 0 2rem 0;
  opacity: 0.8;
  max-width: 600px;
  margin-left: auto;
  margin-right: auto;
}

.hero-actions {
  display: flex;
  gap: 1rem;
  justify-content: center;
  flex-wrap: wrap;
}

.btn {
  display: inline-block;
  padding: 0.75rem 2rem;
  border-radius: 8px;
  text-decoration: none;
  font-weight: 600;
  transition: all 0.3s ease;
  border: 2px solid transparent;

  &.btn-primary {
    background: white;
    color: var(--color-brand);

    &:hover {
      background: var(--color-background);
      transform: translateY(-2px);
    }
  }

  &.btn-secondary {
    background: transparent;
    color: white;
    border-color: white;

    &:hover {
      background: white;
      color: var(--color-brand);
      transform: translateY(-2px);
    }
  }
}

.features {
  padding: 2rem 1rem;
  margin-bottom: 4rem;
}

.features-container {
  max-width: 1200px;
  margin: 0 auto;
}

.section-title {
  text-align: center;
  font-size: 2.5rem;
  font-weight: 700;
  margin: 0 0 3rem 0;
  color: var(--color-heading);
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 2rem;
}

.feature-card {
  background: var(--color-background-soft);
  padding: 2rem;
  border-radius: 12px;
  text-align: center;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s ease;

  &:hover {
    transform: translateY(-5px);
  }
}

.feature-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.feature-card h3 {
  font-size: 1.25rem;
  font-weight: 600;
  margin: 0 0 1rem 0;
  color: var(--color-heading);
}

.feature-card p {
  color: var(--color-text);
  line-height: 1.6;
  margin: 0;
}

.getting-started {
  background: var(--color-background-mute);
  padding: 4rem 1rem;
}

.getting-started-container {
  max-width: 1000px;
  margin: 0 auto;
}

.steps {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 3rem;
}

.step {
  text-align: center;
}

.step-number {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 60px;
  height: 60px;
  background: var(--color-brand);
  color: white;
  border-radius: 50%;
  font-size: 1.5rem;
  font-weight: 700;
  margin-bottom: 1rem;
}

.step h3 {
  font-size: 1.25rem;
  font-weight: 600;
  margin: 0 0 1rem 0;
  color: var(--color-heading);
}

.step p {
  color: var(--color-text);
  line-height: 1.6;
  margin: 0;
}
</style>