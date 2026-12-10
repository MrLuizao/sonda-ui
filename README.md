# Sonda — Auditorías Operativas SaaS

**Sonda** (*by Fundere*) es una plataforma SaaS **Multi-Tenant** y **PWA Offline-First** construida con **Nuxt 3 + Vue 3 + Nuxt UI + Pinia**, diseñada para digitalizar auditorías operativas en cadenas de sucursales (restaurantes, cafeterías, clínicas y retail).

## Capacidades Principales
- **5 Niveles de Usuario (RBAC + Route Middleware)**:
  - **Super Admin (Fundere)**: Control de plataforma, cambio de clientes SaaS, módulos PLUS e importación/exportación de workspaces JSON.
  - **Corporativo**: Tablero Ejecutivo, sucursales, editor de plantillas versionadas y gestión de usuarios.
  - **Auditor / Evaluador**: Ejecución móvil-first de checklists, fotos del Antes, penalizaciones críticas, firma táctil y validación del Después.
  - **Gerente de Sucursal**: Bandeja de compromisos pendientes y carga de fotos del Después.
  - **Franquiciatario**: Seguimiento de sus sucursales, evolución trimestral y descarga directa de PDFs.
- **Módulos PLUS**:
  - **Modo Offline (PWA)**: Captura de auditorías y fotos sin señal.
  - **Sello Anti-Fraude en Fotos**: Estampa automática `SONDA VERIFIED` con fecha, hora y sucursal.
  - **Radar de Reincidencias**: Detección automática de hallazgos repetidos en toda la cadena.
  - **3 Reportes PDF + Envío por WhatsApp**: Compromisos (con fotos Antes/Después y firma), Listado Completo de Puntos para Franquiciatarios y Oficio Formal de Incumplimiento.
- **Modo Claro y Modo Oscuro** nativos con `useColorMode()` y componentes estandarizados de **Nuxt UI**.

## Desarrollo Local

```bash
# 1. Instalar dependencias
pnpm install

# 2. Copiar variables de entorno (opcional)
cp .env.example .env

# 3. Levantar servidor de desarrollo
npx nuxt dev

# 4. Ejecutar pruebas unitarias (scoring + RBAC)
npx vitest run

# 5. Compilar para producción (SSR + PWA)
npx nuxt build
```

## Configuración de Workspaces Demo
En `nuxt.config.ts` (o vía `.env`):
- `NUXT_PUBLIC_SHOW_INTERNAL_WORKSPACES=false` oculta workspaces internos de prospectos.
- `NUXT_PUBLIC_DEFAULT_WORKSPACE_ID=cafe-nomada` define el workspace inicial.
