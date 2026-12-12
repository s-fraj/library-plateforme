# Where each TP is used in Mini Library

Université de Gabès · ISI Médenine · LSI3 — Framework JavaScript Vue.js

## TP2 — Data binding and directives (`v-if`, `v-else`, `v-show`, `v-for`)

| Concept | Where | What it does in the app |
|---|---|---|
| `v-for` + `:key` | `views/HomeView.vue` | shows the "All Books" grid (and the Top 5 trending row) |
| `v-for` + `:key` | `views/BooksView.vue` | shows the full catalog |
| `v-for` | `views/BookDetailView.vue` | genre tags; the status options of the `<select>` |
| `v-for` | `views/ProfileView.vue` | the 3 library sections (Reading Now / To Read / Finished) and their books |
| `v-if` / `v-else` | `components/NavBar.vue` | **Log In** button when logged out, avatar menu when logged in (same idea as "Vous êtes connecté / pas connecté" in TP2); ☀️ / 🌙 icon |
| `v-show` | `components/NavBar.vue` | the avatar dropdown stays in the DOM and is only shown/hidden (toggled often) |
| `v-if` / `v-else-if` / `v-else` | `views/BookDetailView.vue` | loading → error → book page; **Add To Library** button or status `<select>` |
| `v-if` / `v-else` | `views/LoginView.vue` | switches between the login form and the register form (name field only in register) |
| `v-if` / `v-else` | `views/ProfileView.vue` | "My Library" tab vs "Settings" tab; "Nothing here yet" empty state |
| `v-if` | `views/HomeView.vue`, `views/BooksView.vue` | "No books found" message |
| `v-if` | `App.vue` | "You are offline" banner |
| Interpolation `{{ }}`, `:src`, `:to`, `:class`, `:style` | all views / components | data binding |

## TP3 — Data transmission between components (props, emit, provide/inject)

| Concept | Where | What it does in the app |
|---|---|---|
| **props** (parent → child) | `BookCard.vue` receives `book` from `HomeView` / `BooksView` | each card displays one book (like `StudentCard` in TP3) |
| **props** | `NavBar.vue` receives `user` and `loggedIn` from `App.vue` | the navbar knows who is logged in |
| **props** | `SearchBar.vue` receives `query` | the text shown in the search input |
| **emit** (child → parent) | `SearchBar.vue` emits `update:query` (used as `v-model:query` in `NavBar.vue`) | typing in the search bar updates the shared search text |
| **emit** | `NavBar.vue` emits `logout`, handled by `App.vue` (`@logout="deconnexion"`) | the child does not log out by itself; the parent does |
| **provide** | `App.vue` provides `theme`, `choisirClair`, `choisirSombre` | the theme lives in the ancestor component |
| **inject** | `NavBar.vue` injects them | the ☀️/🌙 button changes the theme (same pattern as `ThemeSelector` / `ThemeDisplay` in TP3) |
| `v-model` on inputs | `LoginView.vue`, `ProfileView.vue` | forms (like `StudentForm` in TP3) |

## TP4 — Advanced concepts (computed, watch, watchEffect, reactive, directive, hooks, slots)

| Concept | Where | What it does in the app |
|---|---|---|
| `computed` | `views/HomeView.vue` → `trending`, `filteredBooks` | Top 5 by rating; live search filter (title or author) |
| `computed` | `views/BooksView.vue` → `filtered` | same search filter on the catalog page |
| `computed` | `views/ProfileView.vue` → `aLire`, `enCours`, `termines` | the three library lists are derived from one array, never stored separately (like `restantes` in TP4) |
| `computed` | `views/BookDetailView.vue` → `myStatus` | the user's status for the displayed book |
| `watch` | `App.vue` (on `theme`) | saves the theme in `localStorage` and applies it to the page |
| `watchEffect` | `App.vue` | updates `document.title` (page name + number of books in your library) — like TP4's `restantes` in the tab title |
| `reactive` | `views/LoginView.vue` → `form`; `views/ProfileView.vue` → `nomForm`, `mdpForm`; `store/auth.js` → `auth` | groups the fields of a form / the auth state in one reactive object |
| Local directive `vFocus` | `SearchBar.vue`, `LoginView.vue`, `ProfileView.vue` | automatically focuses the input |
| `onMounted` | `App.vue` | registers `online` / `offline` / Ctrl+K listeners; loads the user's library |
| `onMounted` | all views | loads the books / the book from the API |
| `onUnmounted` | `App.vue` | removes the three listeners |
| Slots (`<slot name="titre">` + default `<slot />`) | `components/Panel.vue` | reusable box |
| Slots used | `views/AboutView.vue`, `views/ProfileView.vue` (`<template #titre>`) | "About Us" panels, "Change name" / "Change password" panels |
| Shared state in a module | `store/search.js`, `store/library.js` | `ref` shared by the navbar and the pages |

| `v-if` / `v-else` / `v-for` / `computed` / `reactive` | `views/AdminView.vue` | admin panel: Books / Users tabs, add-modify form, filtered table |

## Extras beyond the TPs

Vue Router (routes, `:id` param, navigation guard on `/profile`, redirect after login), `fetch` + JWT
authentication, an Express API with a JSON database, and a light/dark theme with CSS variables.
