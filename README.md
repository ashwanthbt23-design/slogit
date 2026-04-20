# Smart Learning Outcome Gap Identification Tool (MERN)

Full-stack MERN web app that analyzes student assessment scores, identifies learning outcome gaps, and supports mentor matching + progress tracking.

## Tech Stack (Strict)

- Frontend: React (functional components), Bootstrap, Axios
- Backend: Node.js, Express.js
- Database: MongoDB Atlas
- Auth: JWT + role-based access (student/faculty/admin)

## Folder Structure

```
/backend
  /config
  /controllers
  /models
  /routes
  /middleware
  /utils

/frontend
  /src
    /components
    /pages
    /services
    /utils
```

## 1) MongoDB Atlas Setup

Create a MongoDB Atlas cluster and copy your connection string (SRV).

Example:

`mongodb+srv://<username>:<password>@<cluster>.mongodb.net/<db>?retryWrites=true&w=majority`

## 2) Backend Setup

Open a terminal:

```bash
cd backend
copy .env.example .env
```

Edit `backend/.env` and set:

- `MONGO_URI` (your Atlas URI)
- `JWT_SECRET` (any long random string)

Run backend:

```bash
npm install
npm run dev
```

Backend health check:

`GET http://localhost:5000/api/health`

### Optional: Seed demo data

This creates:
- an `admin` user (demo)
- default skills (Programming, DBMS, AI)
- (optional) demo faculty accounts if enabled

```bash
cd backend
npm run seed
```

If you want demo faculty too, set in `backend/.env`:
- `SEED_DEMO_FACULTY=true`

## 3) Frontend Setup

```bash
cd frontend
copy .env.example .env
npm install
npm run dev
```

Open:

`http://localhost:5173`

## Roles

- **Student**: assessment → gap result → suggestions → request mentor → re-evaluate → progress history
- **Faculty**: set expertise → view requests → accept/reject → add progress notes/feedback
- **Admin**: manage skills/targets → analytics dashboard (gap distribution, mentor effectiveness)

## Notes

- Admin registration is disabled by default. To allow it (for demo), set in `backend/.env`:
  - `ALLOW_ADMIN_REGISTER=true`

