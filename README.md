# SIGAT Frontend — Vue 3 + Vite + Tailwind CSS

Sistema de Gestión Administrativa para Casa Hogar  
Stack: **Vue 3** · **Vite** · **Tailwind CSS** · **Pinia** · **Vue Router** · **Axios** · **Chart.js**

---

## Estructura del proyecto

```
sigat-vue/
├── index.html
├── vite.config.js          ← proxy /api → backend :3000
├── tailwind.config.js
├── postcss.config.js
├── package.json
└── src/
    ├── main.js
    ├── App.vue
    ├── assets/
    │   └── main.css        ← clases Tailwind + componentes utilitarios
    ├── router/
    │   └── index.js        ← rutas + guardas por rol
    ├── stores/
    │   └── auth.store.js   ← Pinia: sesión, token, rol
    ├── services/
    │   ├── api.js          ← instancia Axios con interceptores JWT
    │   └── index.js        ← todos los servicios (auth, pacientes, etc.)
    ├── components/
    │   ├── layout/
    │   │   ├── AppLayout.vue
    │   │   ├── AppSidebar.vue
    │   │   └── AppTopbar.vue
    │   └── ui/
    │       ├── BaseModal.vue
    │       ├── BaseEmpty.vue
    │       ├── StatCard.vue
    │       └── FormField.vue
    └── views/
        ├── LoginView.vue
        ├── DashboardView.vue
        ├── PacientesView.vue
        ├── PersonalView.vue
        ├── TurnosView.vue
        ├── FacturacionView.vue
        ├── FinanzasView.vue
        ├── MarketingView.vue
        ├── UsuariosView.vue
        └── ForbiddenView.vue
```

---

## Guía paso a paso — Instalación y puesta en marcha

### Requisitos previos
- Node.js 18 o superior (`node -v` para verificar)
- npm 9+ o pnpm 8+
- El backend Node.js (`sigat-backend`) corriendo en el puerto 3000
- MySQL con la base de datos `sigat_db` inicializada

---

### Paso 1 — Preparar el backend

Asegúrate de que el backend ya esté corriendo:

```bash
cd sigat-backend
cp .env.example .env        # configura DB_PASSWORD y JWT_SECRET
npm install
npm run dev
# → SIGAT Backend corriendo en http://localhost:3000
```

Verifica que responda:
```bash
curl http://localhost:3000/health
# → {"ok":true,"service":"SIGAT API"}
```

---

### Paso 2 — Descomprimir e instalar el frontend

```bash
# Descomprime el ZIP o clona la carpeta sigat-vue
cd sigat-vue

# Instala todas las dependencias
npm install
```

Dependencias que se instalan automáticamente:
- `vue` + `vue-router` + `pinia` — framework y estado
- `axios` — cliente HTTP con interceptores JWT
- `chart.js` — gráficos del dashboard
- `@heroicons/vue` — íconos SVG
- `vue-toastification` — notificaciones toast
- `dayjs` — manejo de fechas
- `tailwindcss` + `@tailwindcss/forms` — estilos

---

### Paso 3 — Verificar la configuración del proxy

Abre `vite.config.js`. El proxy ya está configurado:

```js
server: {
  proxy: {
    '/api': {
      target: 'http://localhost:3000',  // ← apunta a tu backend
      changeOrigin: true
    }
  }
}
```

Esto significa que todas las peticiones a `/api/...` desde el frontend
serán redirigidas automáticamente al backend. No necesitas configurar CORS
durante el desarrollo.

Si tu backend corre en otro puerto, cambia `3000` por el puerto correcto.

---

### Paso 4 — Iniciar el servidor de desarrollo

```bash
npm run dev
# → Local: http://localhost:5173
```

Abre http://localhost:5173 en tu navegador.  
Deberías ver la pantalla de login de SIGAT.

---

### Paso 5 — Iniciar sesión

Usa los usuarios creados por el script SQL:

| Usuario | Contraseña | Rol            | Acceso                                      |
|---------|-----------|----------------|---------------------------------------------|
| `admin` | `1234`    | Administrador  | Todo el sistema                             |
| `maria` | `1234`    | Administrativo | Pacientes, Turnos, Facturación, Finanzas    |
| `juan`  | `1234`    | Operativo      | Solo Dashboard y Turnos (lectura)           |

> **Nota:** Las contraseñas de demo son sencillas. Cámbialas antes de producción
> ejecutando `PUT /api/auth/change-password` o desde el módulo de Usuarios.

---

### Paso 6 — Construir para producción

Cuando el sistema esté listo para desplegarse:

```bash
npm run build
```

Esto genera la carpeta `dist/` con archivos estáticos optimizados.  
Para desplegar en un servidor (Nginx, Apache, etc.):

```nginx
# nginx.conf — ejemplo mínimo
server {
    listen 80;
    root /var/www/sigat/dist;
    index index.html;

    # SPA: todas las rutas redirigen a index.html
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Proxy al backend
    location /api {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

---

## Flujo de autenticación

```
LoginView
    │
    ▼
auth.store.login()  →  POST /api/auth/login
    │
    ├── Guarda token en localStorage
    ├── Guarda datos del usuario (nombre, rol)
    │
    ▼
router guard (beforeEach)
    │
    ├── Sin token  →  redirige a /login
    ├── Rol insuficiente  →  redirige a /forbidden
    └── OK  →  permite acceso a la vista
```

Cada petición Axios incluye automáticamente el header:
```
Authorization: Bearer <token>
```

Si el backend devuelve `401`, Axios limpia la sesión y redirige al login.

---

## Control de acceso por rol

| Módulo           | Administrador | Administrativo | Operativo |
|------------------|:---:|:---:|:---:|
| Dashboard        | ✅  | ✅  | ✅  |
| Pacientes        | ✅  | ✅  | ❌  |
| Personal         | ✅  | ❌  | ❌  |
| Turnos           | ✅  | ✅  | ❌  |
| Facturación      | ✅  | ✅  | ❌  |
| Ingresos/Egresos | ✅  | ✅  | ❌  |
| Marketing        | ✅  | ❌  | ❌  |
| Usuarios         | ✅  | ❌  | ❌  |

Los menús no accesibles se ocultan automáticamente del sidebar según el rol.

---

## Modo offline / demo

Todas las vistas incluyen datos de demostración en el bloque `catch` de cada
`load()`. Si el backend no está disponible, la app muestra datos de ejemplo
y sigue siendo navegable.

---

## Comandos útiles

```bash
npm run dev      # servidor de desarrollo con hot reload
npm run build    # construir para producción → carpeta dist/
npm run preview  # previsualizar el build de producción localmente
```

---

## Problemas comunes

| Síntoma | Causa | Solución |
|---------|-------|----------|
| Error 401 en todas las peticiones | Token expirado o JWT_SECRET cambiado | Cerrar sesión y volver a entrar |
| Pantalla en blanco al abrir | Error de JavaScript en consola | Revisar consola del navegador (F12) |
| `npm install` falla | Node.js < 18 | Actualizar con `nvm install 18` |
| Los datos no cargan pero el login funciona | Backend caído | Iniciar `npm run dev` en sigat-backend |
| Proxy no funciona en producción | Solo aplica en dev | Configurar Nginx como se muestra arriba |
