# Blog Platform with Comments

A full-stack blogging platform with authentication, posts, and comments.

## Tech Stack
- **Backend**: Node.js, Express, SQLite, JWT auth, bcrypt
- **Frontend**: Vanilla HTML/CSS/JS (single-page app)

## Setup

### Backend
```bash
cd backend
npm install
npm start
```
Server runs at http://localhost:4000

### Frontend
Open `frontend/index.html` in a browser, or serve it:
```bash
cd frontend
npx serve .
```

## API Endpoints

### Auth
- `POST /api/auth/register` — `{ username, email, password }`
- `POST /api/auth/login` — `{ email, password }` → `{ token, user }`

### Posts
- `GET /api/posts` — list all posts
- `GET /api/posts/:id` — get post + comments
- `POST /api/posts` (auth) — `{ title, content }`
- `PUT /api/posts/:id` (auth, owner) — `{ title, content }`
- `DELETE /api/posts/:id` (auth, owner)

### Comments
- `POST /api/posts/:id/comments` (auth) — `{ content }`
- `DELETE /api/comments/:id` (auth, owner)

## Features
- User registration & login with JWT
- Create / edit / delete own posts
- Comment on any post
- Delete own comments
- SQLite database (auto-created on first run)
