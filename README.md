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

# 2. Copiar variables de entorno (incluye llaves de Firebase)
cp .env.example .env

# 3. Levantar servidor de desarrollo
pnpm dev

# 4. Ejecutar pruebas unitarias (scoring + RBAC)
pnpm test
```

## Build y Despliegue en Firebase Hosting (`sonda-38ccf`)

El proyecto compila como SPA/PWA estático en `.output/public` (configurado en `firebase.json` y `.firebaserc`).

```bash
# 1. Iniciar sesión en Firebase CLI (solo la primera vez)
npx firebase-tools login

# 2. Construir el sitio estático + PWA
pnpm generate

# 3. Previsualizar localmente el build estático (opcional)
npx serve .output/public

# 4. Construir y publicar directamente en Firebase Hosting (https://sonda-38ccf.web.app)
pnpm run deploy

# 5. Publicar reglas de seguridad de Firestore (plan Spark)
npx firebase-tools deploy --only firestore:rules --project sonda-38ccf
```

## Arquitectura de Base de Datos en Cloud Firestore (Multi-Tenant)

La aplicación persiste y sincroniza en tiempo real (`onSnapshot` + `persistentLocalCache` offline) bajo la siguiente estructura en **Cloud Firestore (Standard / Native)**:

```text
organizations/
└── org-mutcha-pizza                  # Configuración de empresa (umbrales 95/80/70, módulos PLUS, identidad)
    ├── branches/                     # Catálogo de 31 sucursales (municipio, tipo, franquicia/propia, gerente, franquiciatario, supervisor, historial)
    ├── templates/                    # Plantillas versionadas (5 áreas, 75 puntos con ponderación, 11 penalizaciones críticas)
    ├── users/                        # Directorio de usuarios y roles RBAC (Super Admin, Corporativo, Supervisores, Gerentes, Franquiciatarios)
    └── audits/                       # Evaluaciones mensuales (folio, fecha, snapshots inmutables, 75 respuestas, penalizaciones, firma, resumen)
        └── actionItems/              # Compromisos y subsanados Antes / Después (acción correctiva, responsable, urgencia, fecha límite, fotos, estatus)
```

### Decisiones clave de arquitectura
- **Aislamiento Multi-Tenant (`organizations/{orgId}`)**: permite operar varias cadenas/marcas desde la misma instancia sin mezclar datos.
- **Snapshots inmutables en auditorías**: cada auditoría guarda `templateSnapshot` y `branchSnapshot` para que cambios futuros en la plantilla nunca alteren calificaciones históricas.
- **Subcolección `actionItems` independiente**: agiliza la carga de evidencias del *Después* y aprobaciones sin reescribir las 75 respuestas de la auditoría.
- **Compatible con plan gratuito Spark**: las fotos Antes/Después se comprimen (`≤ 80 KB`, `960px` máx.) y se guardan inline cuando `enableFirebaseStorage: false`; al activar Firebase Storage (plan Blaze) solo se cambia a `true` en `nuxt.config.ts`.
- **PWA Instalable + Offline-First**: incluye `manifest.webmanifest`, íconos `192x192`, `512x512`, `maskable`, `apple-touch-icon.png` y precaché Workbox (`sw.js`).

## Paridad Validada contra Excel (`Evaluacion_Operativa_MP_Diciembre.xlsx`)
- **31 sucursales reales** con municipio, tipo (`CON_COMEDOR` / `FOOD_COURT`), franquicia/propia, gerente real y franquiciatario real.
- **3 supervisores reales**: Erika, Néstor y Santos.
- **75 reactivos / 137.0 pts base** (con exclusión automática de `N/A` del denominador) + **11 penalizaciones críticas** con escalamiento a `≤ -20 pts`.
- **8 sucursales evaluadas con coincidencia exacta contra `Totales`** (validadas por `pnpm test`): Diego Díaz (`90.3%`), Pablo Livas (`89.8%`), Raúl Salinas (`88.3%`), Margaritas (`86.0%`), Linda Vista (`84.7%`), La Fe (`84.5%`), Salinas Victoria (`82.8%`) y Santa Rosa (`80.2%`), junto con sus hallazgos y `% Subsanado` reales.

## Configuración de Workspaces y Firebase (`nuxt.config.ts`)
- `showInternalWorkspaces: true` — habilita **Mutcha Pizza**.
- `showDemoWorkspaces: false` — oculta los workspaces demo (*Café Nómada* y *Clínicas Aura Dental*) sin eliminar la funcionalidad multi-tenant.
- `showSuperAdminOption: true` — muestra u oculta el acceso **Super Admin** en `/login` y el header.
- `defaultWorkspaceId: 'mutcha-pizza'` — define el workspace inicial.
- `enableFirebaseStorage: false` — cambiar a `true` cuando se active Firebase Storage (plan Blaze).
