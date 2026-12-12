import { createRouter, createWebHistory } from 'vue-router'
import { auth } from '../store/auth.js'
import HomeView from '../views/HomeView.vue'
import BooksView from '../views/BooksView.vue'
import BookDetailView from '../views/BookDetailView.vue'
import LoginView from '../views/LoginView.vue'
import AboutView from '../views/AboutView.vue'
import ProfileView from '../views/ProfileView.vue'
import ReadView from '../views/ReadView.vue'
import AdminView from '../views/AdminView.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'home', component: HomeView, meta: { title: 'Home' } },
    { path: '/books', name: 'books', component: BooksView, meta: { title: 'Books' } },
    { path: '/books/:id', name: 'book', component: BookDetailView, meta: { title: 'Book' } },
    { path: '/read/:id', name: 'read', component: ReadView, meta: { title: 'Reading' } },
    { path: '/about', name: 'about', component: AboutView, meta: { title: 'About Us' } },
    { path: '/login', name: 'login', component: LoginView, meta: { title: 'Log In' } },
    { path: '/profile', name: 'profile', component: ProfileView, meta: { title: 'Profile', requiresAuth: true } },
    { path: '/admin', name: 'admin', component: AdminView, meta: { title: 'Admin', requiresAdmin: true } },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
  scrollBehavior: () => ({ top: 0 }),
})

// Navigation guard: /profile needs a session, /admin needs an admin, /login is useless when already logged in
// (the API checks the role again on every admin request - this guard is only for the UI)
router.beforeEach((to) => {
  if (to.meta.requiresAdmin) {
    if (!auth.isLoggedIn) return { name: 'login', query: { redirect: to.fullPath } }
    if (auth.user?.role !== 'admin') return { name: 'home' }
  }
  if (to.meta.requiresAuth && !auth.isLoggedIn) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }
  if (to.name === 'login' && auth.isLoggedIn) return { name: auth.user?.role === 'admin' ? 'admin' : 'home' }
})

export default router
