# Mini Library

Vue.js 3 student project (ISI Médenine · LSI3) — a small online library:
browse 30 classic books, search by title/author, read a summary on hover, open a book page,
and add it to your personal library (**To Read / Reading Now / Finished**).

- **Frontend:** Vue 3 (Composition API, `<script setup>`) + Vue Router + Vite
- **Backend:** Express + JWT authentication + a JSON-file database (no database install needed)
- Which TP is used where: see **[TP_USAGE.md](TP_USAGE.md)**

## Requirements

- **Node.js 18 or newer** (check with `node -v`)
- Covers are loaded from the `cover` URL of each book (Project Gutenberg) → you need an internet connection to see them

## Run it (two terminals)

**Terminal 1 — backend (port 4000)**

```bash
cd backend
npm install
npm start
```

Put the book PDFs in `backend/books/` (file names = the `file` field in `default-books.json`).
On first start it creates `backend/data/books.json` from `backend/default-books.json` (30 books) and an **admin account** (see below).

**Terminal 2 — frontend (port 5173)**

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173** — the Vite proxy forwards every `/api/...` request to the backend.

> The backend must be running, otherwise the pages stay empty and you will see
> "Cannot reach the server".

### Admin panel

Log in with the default admin account → you land on **/admin**:

| Email | Password |
|---|---|
| `admin@minilibrary.com` | `admin123` |

(change it with `ADMIN_EMAIL` / `ADMIN_PASSWORD` environment variables **before the first start**, or delete `backend/data/` to recreate it)

- **Books** tab: list, filter, **add**, **modify**, **remove** books
- **Users** tab: list of registered users (read only)
- Log out from the avatar menu. Normal users cannot open `/admin`, and the API refuses their requests (403).

### Changing the default catalog

Edit `backend/default-books.json`, then reset: `cd backend && npm run seed`
(this also clears users' libraries, because they refer to book ids).
> Coming from the old 12-book version? Run `npm run seed` once (or delete `backend/data/`).

## Using the app

1. Browse **Home** (top 5 by rating + all books) or **Books**.
2. Type in the search bar (or press **Ctrl + K**) — filters by title or author.
3. Hover a cover for the summary, click it to open the book page.
4. Click **Read** → the PDF opens in the reader page (`/read/:id`); without the PDF you get a link to the online version.
5. **Add To Library** → if you are not logged in you are sent to the login page, then brought back to the book.
5. **Sign up** to create an account (name, email, password ≥ 6 characters).
6. The avatar menu → **Profile**: your library grouped by status, change a status, remove a book, and
   **Settings** to change your name or password.
7. The ☀️ / 🌙 button switches the theme (remembered after reload).

## Project structure

```
mini-library/
├── README.md
├── TP_USAGE.md                     where each TP (2, 3, 4) is used
├── backend/
│   ├── server.js                   Express app, port 4000
│   ├── db.js                       tiny JSON database helper
│   ├── books/                      the PDF files to read
│   ├── default-books.json          the 30 default books (edit me)
│   ├── seed.js                     loads the JSON + creates the admin  (npm run seed = reset the catalog)
│   ├── middleware/auth.js          JWT sign + requireAuth + requireAdmin
│   └── routes/ auth.js  books.js  library.js  admin.js
└── frontend/
    ├── vite.config.js              dev server + /api proxy
    ├── index.html
    └── src/
        ├── main.js  api.js  App.vue  style.css
        ├── router/index.js         routes + navigation guard
        ├── store/ auth.js  library.js  search.js
        ├── components/ NavBar.vue  SearchBar.vue  BookCard.vue  Panel.vue
        └── views/ HomeView  BooksView  BookDetailView  LoginView  AboutView  ProfileView  AdminView
```

## API (all under `/api`)

| Method | Route | Auth | Purpose |
|---|---|---|---|
| POST | `/auth/register` | – | create account → `{ token, user }` |
| POST | `/auth/login` | – | log in → `{ token, user }` |
| GET | `/auth/me` | ✔ | current user |
| PUT | `/auth/profile` | ✔ | `{ name }` or `{ currentPassword, newPassword }` |
| GET | `/books` | – | all books (`?q=` filters title/author) |
| GET | `/books/:id` | – | one book |
| GET | `/books/:id/file` | – | the book's PDF (`backend/books/<file>`), 404 if missing |
| GET | `/admin/users` | admin | list users |
| POST | `/admin/books` | admin | add a book |
| PUT | `/admin/books/:id` | admin | modify a book |
| DELETE | `/admin/books/:id` | admin | remove a book |
| GET | `/library` | ✔ | my library `[{ bookId, status, book }]` |
| POST | `/library` | ✔ | add/update `{ bookId, status }` |
| PUT | `/library/:bookId` | ✔ | change status |
| DELETE | `/library/:bookId` | ✔ | remove from my library |

`status` is one of `to_read`, `reading`, `finished`. Protected routes expect the header
`Authorization: Bearer <token>` (the frontend adds it automatically in `src/api.js`).

## Troubleshooting

| Problem | Fix |
|---|---|
| Pages are empty / "Cannot reach the server" | Start the backend (`cd backend && npm start`) |
| `EADDRINUSE: port 4000` | Another program uses the port: close it, or run `PORT=4001 npm start` (Windows: `set PORT=4001 && npm start`) and change the proxy target in `frontend/vite.config.js` |
| Port 5173 already used | Vite will pick the next free port and print it in the terminal |
| Covers do not show | They come from gutenberg.org: check your internet connection |
| Reset everything | Stop the backend, delete `backend/data/`, start it again |

Ratings are sample data for the demo.
