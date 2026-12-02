# UniLibrary – Online Library Reservation System

UniLibrary is a full-stack web application for a university library. Students can search the catalog, reserve books online with a return date, track their reservations and comment on books. Librarians (admins) manage the catalog, reservations, users and comments from an admin dashboard.

> CSCI426 Advanced Web Programming · Fall 2026 · Mohamad Baydoun (72130222) · Instructor: Dr. Samira Klaylat

- **Live website (Hostinger):** https://library.brilliants9.com/
- **Live API (Hostinger, Node.js):** https://library.brilliants9.com/api/health
- **GitHub Pages copy:** https://mohamadbaydoun9.github.io/ReactProjectLibrary/

## The problem

Students often have to walk to the library just to find out whether a book is on the shelf, and reservations and return dates are tracked by hand. UniLibrary puts the catalog, live availability and reservations online, with separate access for students and library staff.

## Features

| | Student | Admin |
|---|---|---|
| Browse and search books and authors | ✅ | ✅ |
| Sign up / log in (JWT) | ✅ | ✅ |
| Reserve a book (available copies update live) | ✅ | ✅ |
| Comment on books, edit / delete own comments | ✅ | ✅ |
| **User dashboard**: my reservations, cancel, my comments, profile | ✅ | |
| **Admin dashboard**: statistics, most reserved books, books by genre | | ✅ |
| Add / edit / delete books and authors | | ✅ |
| See every reservation, mark books returned, delete reservations | | ✅ |
| Manage users (change role, delete) and moderate comments | | ✅ |

Role-based access control is enforced **on the server** (`requireAuth` + `requireRole("admin")` middleware), not only by hiding buttons.

## Tech stack

| Layer | Technologies |
|---|---|
| Front-end | React 19, Bootstrap 5, Bootstrap Icons, Fetch API |
| Back-end | Node.js, Express 5, JSON Web Tokens (jsonwebtoken), bcryptjs, cors, dotenv |
| Database | MySQL 8+ (mysql2 driver, parameterised queries, transactions) |
| Hosting | Hostinger (front-end, Node.js API and MySQL), GitHub Pages, Git & GitHub |

## Architecture

```
React (Hostinger / GitHub Pages)  ──HTTP/JSON + Bearer token──►  Express API (Hostinger Node.js)  ──SQL──►  MySQL (Hostinger)
```

## Database schema

Five related tables (`server/db/schema.sql`):

```mermaid
erDiagram
    USERS ||--o{ RESERVATIONS : makes
    USERS ||--o{ COMMENTS : writes
    AUTHORS ||--o{ BOOKS : writes
    BOOKS ||--o{ RESERVATIONS : "is reserved in"
    BOOKS ||--o{ COMMENTS : has
    USERS {
        int id PK
        varchar name
        varchar email UK
        varchar password_hash
        enum role "student | admin"
        timestamp created_at
    }
    AUTHORS {
        int id PK
        varchar name
        varchar genre
        int total_books
        varchar image
        text bio
    }
    BOOKS {
        int id PK
        varchar title
        int author_id FK
        varchar genre
        decimal rating
        int pages
        int published_year
        varchar cover_image
        text description
        int available_copies
    }
    RESERVATIONS {
        int id PK
        int user_id FK
        int book_id FK
        date reserve_date
        date return_date
        enum status "Active | Returned"
    }
    COMMENTS {
        int id PK
        int book_id FK
        int user_id FK
        text text
        timestamp created_at
    }
```

## API endpoints

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/auth/signup` | public | Create a student account, returns token |
| POST | `/api/auth/login` | public | Log in, returns token |
| GET | `/api/auth/me` | logged in | Current user |
| GET | `/api/books?search=` | public | List / search books |
| GET | `/api/books/:id` | public | One book with its comments |
| POST / PUT / DELETE | `/api/books[/:id]` | admin | Create / update / delete a book |
| GET | `/api/authors[/:id]` | public | List authors / one author |
| POST / PUT / DELETE | `/api/authors[/:id]` | admin | Create / update / delete an author |
| GET | `/api/reservations` | logged in | Own reservations (admin: all) |
| POST | `/api/reservations` | logged in | Reserve a book (transaction, checks copies) |
| PATCH | `/api/reservations/:id/return` | admin | Mark as returned |
| DELETE | `/api/reservations/:id` | owner or admin | Cancel a reservation |
| GET | `/api/comments/mine` | logged in | Own comments |
| GET | `/api/comments` | admin | All comments |
| POST | `/api/comments` | logged in | Add a comment |
| PUT / DELETE | `/api/comments/:id` | owner or admin | Edit / delete a comment |
| PUT | `/api/users/me` | logged in | Update own profile |
| GET | `/api/users` | admin | List users |
| PATCH | `/api/users/:id/role` | admin | Change a user's role |
| DELETE | `/api/users/:id` | admin | Delete a user |
| GET | `/api/stats` | admin | Dashboard statistics |
| GET | `/api/health` | public | API and database status |

## Run it on your computer

You need **Node.js 18+** and **MySQL 8+** (for example from WAMP/XAMPP or MySQL Installer).

```bash
git clone https://github.com/MohamadBaydoun9/ReactProjectLibrary.git
cd ReactProjectLibrary
```

**1. Back-end**

```bash
cd server
npm install
cp .env.example .env        # then edit .env with your MySQL user and password
npm run seed                # creates the database, the 5 tables and sample data
npm start                   # API on http://localhost:5000
```

**2. Front-end** (in a second terminal, from the project folder)

```bash
npm install
npm start                   # opens http://localhost:3000/ReactProjectLibrary
```

**3. Demo accounts** (created by `npm run seed`)

| Role | Email | Password |
|---|---|---|
| Admin | admin@unilibrary.edu | admin123 |
| Student | student@unilibrary.edu | student123 |

**4. API check** (optional, with the server running on a freshly seeded database)

```bash
cd server
npm run smoke               # 41 checks: auth, CRUD, role-based access
```

## Deployment

### Live setup – Hostinger (front-end, API and database)
1. hPanel: create the subdomain `library.brilliants9.com` and a MySQL database and user.
2. Upload the `server/` folder to `~/library-api`, run `npm install --omit=dev` with Node 22 (`/opt/alt/alt-nodejs22`), and create `~/library-api/.env` with `DATABASE_URL=mysql://user:password@localhost:3306/database`, `JWT_SECRET` and `CLIENT_ORIGIN`.
3. Run `node db/seed.js` once on the server to create the 5 tables and the sample data.
4. Put this `.htaccess` in `public_html/library/api/` so the web server runs the Express app for every `/api/...` request:
   ```
   PassengerAppRoot /home/<user>/library-api
   PassengerBaseURI /api
   PassengerNodejs /opt/alt/alt-nodejs22/root/usr/bin/node
   PassengerAppType node
   PassengerStartupFile src/index.js
   ```
5. Build the front-end with `PUBLIC_URL=/` and `REACT_APP_API_URL=https://library.brilliants9.com` and upload the `build/` files to `public_html/library/`.

### Back-end and database – Railway (one place)
1. On [railway.app](https://railway.app) create a project → **Deploy from GitHub repo** → choose this repository and set **Root Directory** to `server`.
2. Add a **MySQL** database to the same project.
3. In the API service **Variables** add:
   - `MYSQL_URL` = `${{MySQL.MYSQL_URL}}` (reference to the database)
   - `JWT_SECRET` = a long random string
   - `CLIENT_ORIGIN` = `https://mohamadbaydoun9.github.io`
4. Generate a public domain for the service. Seed the database once from your computer using the database's **public** URL:
   `DATABASE_URL="mysql://..." npm run seed` (inside `server/`).

### Alternative – Render (API) + Aiven (free MySQL)
1. Create a free MySQL service on [aiven.io](https://aiven.io) and copy its connection URL.
2. On [render.com](https://render.com) create a **Web Service** from this repo: Root Directory `server`, Build `npm install`, Start `npm start`.
3. Environment: `DATABASE_URL` (Aiven URL), `DB_SSL=true`, `JWT_SECRET`, `CLIENT_ORIGIN=https://mohamadbaydoun9.github.io`.
4. Seed once from your computer: `DATABASE_URL="mysql://..." DB_SSL=true npm run seed`.

### Front-end – GitHub Pages
Create `.env.production.local` in the project folder (it is git-ignored):

```
REACT_APP_API_URL=https://your-api-domain
```

then:

```bash
npm run deploy
```

## Screenshots

| Home | Book details (reserve + comments) |
|---|---|
| ![Home](docs/screenshots/01-home.png) | ![Book detail](docs/screenshots/04-book-detail.png) |

| Log in | Sign up |
|---|---|
| ![Login](docs/screenshots/03-login.png) | ![Signup](docs/screenshots/02-signup.png) |

| User dashboard – reservations | User dashboard – my comments |
|---|---|
| ![User dashboard](docs/screenshots/05-user-dashboard.png) | ![My comments](docs/screenshots/06-user-comments.png) |

| Admin – overview | Admin – add a book |
|---|---|
| ![Admin overview](docs/screenshots/08-admin-overview.png) | ![Add book](docs/screenshots/09-admin-add-book.png) |

| Admin – books | Admin – reservations |
|---|---|
| ![Admin books](docs/screenshots/10-admin-books.png) | ![Admin reservations](docs/screenshots/12-admin-reservations.png) |

| Admin – users | Admin – comments |
|---|---|
| ![Admin users](docs/screenshots/13-admin-users.png) | ![Admin comments](docs/screenshots/14-admin-comments.png) |

| Mobile – home | Mobile – menu | Mobile – catalog |
|---|---|---|
| ![Mobile home](docs/screenshots/15-mobile-home.png) | ![Mobile menu](docs/screenshots/16-mobile-menu.png) | ![Mobile catalog](docs/screenshots/17-mobile-catalog.png) |

## Project structure

```
├── public/                  React HTML template
├── src/                     React front-end
│   ├── api.js               fetch helper (token, errors)
│   ├── App.js               app state and page switching
│   ├── components/          Navbar, admin dashboard sections
│   └── pages/               Home, Books, Book/Author detail, Login, Signup, dashboards, About
├── server/                  Node.js + Express back-end
│   ├── src/index.js         Express app and routes
│   ├── src/db.js            MySQL connection pool
│   ├── src/middleware/      JWT auth and role checks
│   ├── src/routes/          auth, books, authors, reservations, comments, users, stats
│   └── db/                  schema.sql, seed.js, smoke-test.js
└── docs/screenshots/        UI screenshots
```

## Author

Mohamad Baydoun – 72130222 – individual project.
