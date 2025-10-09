<template>
  <header class="header">
    <div class="header-container">
      <div class="logo">
        <RouterLink to="/" class="logo-link">
          <div class="logo-content">
            <img src="/favicon.svg" alt="UrbanGeoView Logo" class="logo-icon" />
            <h1>UrbanGeoView</h1>
          </div>
        </RouterLink>
      </div>
      
      <nav class="nav">
        <ul class="nav-list">
          <!-- <li class="nav-item">
            <RouterLink to="/" class="nav-link">Inicio</RouterLink>
          </li> -->
          <li class="nav-item">
            <RouterLink to="/" class="nav-link">Mapa</RouterLink>
          </li>
          <li class="nav-item">
            <RouterLink to="/estimaciones" class="nav-link">Estimaciones</RouterLink>
          </li>
        </ul>
      </nav>

      <button class="mobile-menu-toggle" @click="toggleMobileMenu">
        <span class="hamburger"></span>
      </button>
    </div>

    <nav class="mobile-nav" :class="{ active: mobileMenuOpen }">
      <ul class="mobile-nav-list">
        <!-- <li class="mobile-nav-item">
          <RouterLink to="/" class="mobile-nav-link" @click="closeMobileMenu">Inicio</RouterLink>
        </li> -->
        <li class="mobile-nav-item">
          <RouterLink to="/" class="mobile-nav-link" @click="closeMobileMenu">Mapa</RouterLink>
        </li>
        <li class="mobile-nav-item">
          <RouterLink to="/estimaciones" class="mobile-nav-link" @click="closeMobileMenu">Estimaciones</RouterLink>
        </li>
      </ul>
    </nav>
  </header>
</template>

<script setup>
import { ref } from 'vue'
import { RouterLink } from 'vue-router'

const mobileMenuOpen = ref(false)

const toggleMobileMenu = () => {
  mobileMenuOpen.value = !mobileMenuOpen.value
}

const closeMobileMenu = () => {
  mobileMenuOpen.value = false
}
</script>

<style lang="scss" scoped>
.header {
  background: var(--color-background-soft);
  border-bottom: 1px solid var(--color-border);
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.header-container {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
}

.logo {
  h1 {
    margin: 0;
    font-size: 1.5rem;
    font-weight: 700;
    color: var(--color-heading);
  }
}

.logo-link {
  text-decoration: none;
  color: inherit;
}

.logo-content {
  display: flex;
  align-items: center;
  gap: 12px;
}

.logo-icon {
  width: 40px;
  height: 40px;
  transition: transform 0.3s ease;
  
  &:hover {
    transform: scale(1.05);
  }
}

.nav {
  @media (max-width: 768px) {
    display: none;
  }
}

.nav-list {
  display: flex;
  list-style: none;
  margin: 0;
  padding: 0;
  gap: 2rem;
}

.nav-link {
  text-decoration: none;
  color: var(--color-text);
  font-weight: 500;
  padding: 0.5rem 0;
  border-bottom: 2px solid transparent;
  transition: all 0.3s ease;

  &:hover {
    color: var(--color-brand);
    border-bottom-color: var(--color-brand);
  }

  &.router-link-active {
    color: var(--color-brand);
    border-bottom-color: var(--color-brand);
  }
}

.mobile-menu-toggle {
  display: none;
  background: none;
  border: none;
  cursor: pointer;
  padding: 0.5rem;

  @media (max-width: 768px) {
    display: block;
  }
}

.hamburger {
  display: block;
  width: 24px;
  height: 2px;
  background: var(--color-text);
  position: relative;
  transition: all 0.3s ease;

  &::before,
  &::after {
    content: '';
    position: absolute;
    width: 100%;
    height: 2px;
    background: var(--color-text);
    transition: all 0.3s ease;
  }

  &::before {
    top: -8px;
  }

  &::after {
    bottom: -8px;
  }
}

.mobile-nav {
  display: none;
  background: var(--color-background-soft);
  border-top: 1px solid var(--color-border);

  @media (max-width: 768px) {
    display: block;
    max-height: 0;
    overflow: hidden;
    transition: max-height 0.3s ease;

    &.active {
      max-height: 300px;
    }
  }
}

.mobile-nav-list {
  list-style: none;
  margin: 0;
  padding: 1rem;
}

.mobile-nav-item {
  margin-bottom: 0.5rem;
}

.mobile-nav-link {
  display: block;
  text-decoration: none;
  color: var(--color-text);
  padding: 0.75rem 0;
  font-weight: 500;
  border-bottom: 1px solid var(--color-border);

  &:hover {
    color: var(--color-brand);
  }

  &.router-link-active {
    color: var(--color-brand);
  }
}
</style>