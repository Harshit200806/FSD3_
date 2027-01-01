# TaskFlow — MERN Full-Stack Task Manager

A beginner-friendly MERN project with user registration/login and personal task management.

## Features
- Register and log in with email + password
- JWT-protected API routes
- Create, view, edit, complete, and delete tasks
- Filter tasks by All / Pending / Completed
- Responsive React interface
- MongoDB persistence

## Tech stack
- MongoDB + Mongoose
- Express.js + Node.js
- React + Vite
- JWT + bcryptjs

## Requirements
- Node.js 18+ and npm
- MongoDB running locally, or a MongoDB Atlas connection string

## 1. Start the backend
Open a terminal in `server`:

```bash
npm install
```

Copy `.env.example` to `.env`, then set your MongoDB URI and a long random JWT secret.

```bash
npm run dev
```

The API runs at `http://localhost:5000`.

## 2. Start the frontend
Open a second terminal in `client`:

```bash
npm install
npm run dev
```

Open the URL printed by Vite (usually `http://localhost:5173`).

## Environment variables
Backend `server/.env`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/taskflow
JWT_SECRET=replace_this_with_a_long_random_secret
CLIENT_URL=http://localhost:5173
```

Frontend uses `VITE_API_URL`; it defaults to `http://localhost:5000/api`.

## API overview
| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Log in |
| GET | `/api/tasks` | Get signed-in user's tasks |
| POST | `/api/tasks` | Create task |
| PUT | `/api/tasks/:id` | Update task |
| DELETE | `/api/tasks/:id` | Delete task |

All task routes require `Authorization: Bearer <token>`.

## Notes
- Never commit your `.env` file or share your JWT secret.
- This is an educational starter project. Before production use, add rate limiting, stronger validation, security headers, logging, tests, and deployment configuration.
