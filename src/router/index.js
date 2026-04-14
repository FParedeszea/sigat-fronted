import { createRouter, createWebHistory } from 'vue-router'

// Layouts
const AppLayout   = () => import('@/components/layout/AppLayout.vue')

// Views
const LoginView       = () => import('@/views/LoginView.vue')
const DashboardView   = () => import('@/views/DashboardView.vue')
const PacientesView   = () => import('@/views/PacientesView.vue')
const PersonalView    = () => import('@/views/PersonalView.vue')
const TurnosView      = () => import('@/views/TurnosView.vue')
const FacturacionView = () => import('@/views/FacturacionView.vue')
const FinanzasView    = () => import('@/views/FinanzasView.vue')
const MarketingView   = () => import('@/views/MarketingView.vue')
const UsuariosView    = () => import('@/views/UsuariosView.vue')
const ForbiddenView   = () => import('@/views/ForbiddenView.vue')

const routes = [
  { path: '/login', name: 'login', component: LoginView, meta: { public: true } },

  {
    path: '/',
    component: AppLayout,
    meta: { requiresAuth: true },
    children: [
      { path: '',          redirect: '/dashboard' },
      { path: 'dashboard', name: 'dashboard',   component: DashboardView   },
      { path: 'pacientes', name: 'pacientes',   component: PacientesView,   meta: { roles: ['Administrador','Administrativo'] } },
      { path: 'personal',  name: 'personal',    component: PersonalView,    meta: { roles: ['Administrador'] } },
      { path: 'turnos',    name: 'turnos',      component: TurnosView,      meta: { roles: ['Administrador','Administrativo'] } },
      { path: 'facturacion',name:'facturacion', component: FacturacionView, meta: { roles: ['Administrador','Administrativo'] } },
      { path: 'finanzas',  name: 'finanzas',    component: FinanzasView,    meta: { roles: ['Administrador','Administrativo'] } },
      { path: 'marketing', name: 'marketing',   component: MarketingView,   meta: { roles: ['Administrador'] } },
      { path: 'usuarios',  name: 'usuarios',    component: UsuariosView,    meta: { roles: ['Administrador'] } },
      { path: 'forbidden', name: 'forbidden',   component: ForbiddenView },
    ]
  },

  { path: '/:pathMatch(.*)*', redirect: '/' },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

// ── Navigation Guard ─────────────────────────────────────────
router.beforeEach((to, _from, next) => {
  const token = localStorage.getItem('sigat_token')
  const user  = JSON.parse(localStorage.getItem('sigat_user') || 'null')

  if (to.meta.public) return next()

  if (to.meta.requiresAuth && !token) return next('/login')

  if (to.meta.roles && user) {
    if (!to.meta.roles.includes(user.rol)) return next('/forbidden')
  }

  next()
})

export default router
