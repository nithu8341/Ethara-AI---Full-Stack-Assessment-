# Team Task Manager

A full-stack task management app for small teams where admins can create projects, manage members, and assign tasks. Members can track their own work from a simple dashboard with overdue visibility.

This project is intentionally built with practical trade-offs and straightforward code structure, so it feels like a real developer build rather than over-engineered boilerplate.

## Features

- JWT auth with signup/login
- Role-based access (`admin`, `member`)
- Project management (admin can create projects and update members)
- Task management inside projects
  - assign task to a project member
  - status workflow: `todo`, `in-progress`, `done`
  - due date and overdue logic
- Personal dashboard for logged-in user
  - assigned tasks
  - overdue tasks
  - basic stats (total, completed, pending, overdue)

## Tech Stack

- **Backend:** Node.js, Express, MongoDB, Mongoose
- **Frontend:** React (Vite), React Router, basic CSS
- **Auth:** JWT
- **Deployment:** Railway (separate services for API and client)

## Project Structure

```txt
team-task-manager/
  server/
    src/
      config/
      controllers/
      middleware/
      models/
      routes/
      utils/
      app.js
      server.js
    .env.example
    package.json

  client/
    src/
      api/
      components/
      context/
      pages/
      styles/
      App.jsx
      main.jsx
    .env.example
    package.json

  README.md
```

## Database Design (Brief)

- **User**
  - `name`, `email`, `passwordHash`, `role`
- **Project**
  - `name`, `description`, `createdBy (User ref)`, `members (User refs[])`
- **Task**
  - `title`, `description`, `project (Project ref)`, `assignedTo (User ref)`, `createdBy (User ref)`, `status`, `dueDate`

### Relationship Notes

- A project has many members.
- A project has many tasks.
- A task belongs to one project and one assignee.
- Overdue is computed dynamically (`dueDate < now && status !== "done"`), not stored as a static DB field.

## Local Setup

### 1) Clone and install

```bash
git clone <your-repo-url>
cd team-task-manager
```

Backend:

```bash
cd server
npm install
```

Frontend:

```bash
cd ../client
npm install
```

### 2) Environment variables

Create `server/.env`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/team_task_manager
JWT_SECRET=your_long_random_secret
CLIENT_URL=http://localhost:5173
```

Create `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

### 3) Run locally

Backend terminal:

```bash
cd server
npm run dev
```

Frontend terminal:

```bash
cd client
npm run dev
```

## API Routes Summary

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`

### Projects

- `GET /api/projects` (auth)
- `POST /api/projects` (admin only)
- `PATCH /api/projects/:id/members` (admin only)

### Tasks

- `POST /api/projects/:projectId/tasks` (auth, must be project member)
- `GET /api/projects/:projectId/tasks` (auth, must be project member)
- `PATCH /api/tasks/:taskId` (auth, must be project member)

### Dashboard

- `GET /api/dashboard/me` (auth)

## Sample Test Data

Use these while demoing:

- **Admin user**
  - email: `admin@team.local`
  - password: `admin123`
  - role: `admin`
- **Member user**
  - email: `alex@team.local`
  - password: `member123`
  - role: `member`

Suggested project:

- name: `Website Revamp Q2`
- description: `Landing page refresh and analytics tracking cleanup`

Suggested tasks:

1. `Finalize hero section copy` (assigned to Alex, due tomorrow, status `todo`)
2. `Fix mobile navbar overlap` (assigned to Alex, due yesterday, status `in-progress` -> should appear overdue)
3. `Set up conversion event tracking` (assigned to Alex, due next week, status `done`)

## Postman Testing Examples

Base URL:

`http://localhost:5000/api`

### 1) Register admin

`POST /auth/register`

```json
{
  "name": "Project Admin",
  "email": "admin@team.local",
  "password": "admin123",
  "role": "admin"
}
```

### 2) Login

`POST /auth/login`

```json
{
  "email": "admin@team.local",
  "password": "admin123"
}
```

Copy `token` from response.

### 3) Create project (admin)

`POST /projects`

Headers:

- `Authorization: Bearer <token>`

Body:

```json
{
  "name": "Website Revamp Q2",
  "description": "Landing page refresh and analytics tracking cleanup",
  "memberIds": []
}
```

### 4) Add members

`PATCH /projects/:projectId/members`

Headers:

- `Authorization: Bearer <token>`

Body:

```json
{
  "addMemberIds": ["<memberUserId>"],
  "removeMemberIds": []
}
```

### 5) Create task

`POST /projects/:projectId/tasks`

Headers:

- `Authorization: Bearer <token>`

Body:

```json
{
  "title": "Fix mobile navbar overlap",
  "description": "Issue appears on iPhone width around 375px",
  "assignedTo": "<memberUserId>",
  "dueDate": "2026-04-29"
}
```

### 6) Dashboard

`GET /dashboard/me`

Headers:

- `Authorization: Bearer <token>`

## Railway Deployment Notes

Deploy backend and frontend as two separate services from the same repo:

- backend root: `server`
- frontend root: `client`

Backend env:

- `MONGO_URI`
- `JWT_SECRET`
- `CLIENT_URL`

Frontend env:

- `VITE_API_URL` (point this to deployed backend `/api`)

After frontend is deployed, update backend `CLIENT_URL` to frontend URL and redeploy backend.

## Known Trade-offs / Future Improvements

- JWT is stored in localStorage for simplicity (acceptable for demo apps; cookie-based auth is safer for production).
- Validation is basic and done mostly in controllers + Mongoose schema.
- No file uploads/attachments yet.
- No notification system yet (email/slack/push).

