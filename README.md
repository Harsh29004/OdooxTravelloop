# Traveloop 🌍

A full-stack travel planning application built for the Odoo Hiring Hackathon.

## Team Members
- Team Member 1 (GitHub: @handle) — Screens: Auth, Dashboard
- Team Member 2 (GitHub: @handle) — Screens: Itinerary Builder, Budget
- Team Member 3 (GitHub: @handle) — Screens: My Trips, Checklist, Notes

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React.js + Vite + Tailwind CSS |
| Backend | Node.js + Express.js |
| Database | PostgreSQL (local) |
| ORM | Prisma |
| Auth | JWT + bcrypt |
| Validation | express-validator + custom hooks |
| Charts | Recharts |
| Icons | Lucide React |

## Features

- 🔐 Auth: Signup/Login with JWT, bcrypt (12 rounds), field-level validation
- ✈️ Trip CRUD: Create, edit, delete trips with date ranges and cover photos
- 🗺️ Itinerary Builder: Add cities, activities, reorder stops
- 📅 Timeline View: Day-by-day and city-grouped itinerary views
- 💰 Budget Tracker: Expense tracking with pie chart breakdown
- ☑ Packing Checklist: Category tabs, progress bar, bulk actions
- 📝 Trip Notes: Linked to specific stops with inline editing
- 🔗 Public Sharing: Generate shareable links for read-only trip views
- 👤 Profile: Photo upload, name/password management, account deletion
- 🌑 Design: Premium Dark Mode aesthetic with Lucide React iconography

## Setup Instructions

### Prerequisites
- Node.js v18+
- PostgreSQL 14+ running locally

### Step 1 — Backend Setup

> ⚠️ All server commands must be run from inside the `traveloop/server` folder.

```bash
cd d:\odoo\traveloop\server

# 1. Install dependencies
npm install

# 2. Copy environment file and edit it
copy .env.example .env
# Open .env and set DATABASE_URL, e.g.:
# DATABASE_URL="postgresql://postgres:postgres@localhost:5432/traveloop"

# 3. Create the DB tables (run migration)
npx prisma migrate dev --name init

# 4. Seed with 30 cities, 360 activities, and demo data
node prisma/seed.js

# 5. Start the backend server (runs on http://localhost:5000)
npm run dev
```

### Step 2 — Frontend Setup

> ⚠️ Open a **new terminal** for this. Run from `traveloop/client`.

```bash
cd d:\odoo\traveloop\client
npm install
npm run dev
```

Open http://localhost:5173

### Demo Credentials
- **User:** demo@traveloop.com / password123
- **Admin:** admin@traveloop.com / demo1234

## Database Schema

8 core tables: `users`, `trips`, `cities`, `trip_stops`, `activities`, `stop_activities`, `trip_expenses`, `checklist_items`, `trip_notes`

Key relationships:
- User → many Trips (cascade delete)
- Trip → many TripStops (cascade delete)
- TripStop → many StopActivities (cascade delete)
- City → many Activities, TripStops
- StopActivity has unique constraint on (stopId, activityId)

## API Documentation

Base URL: `http://localhost:5000/api`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | /auth/signup | No | Register user |
| POST | /auth/login | No | Login, get JWT |
| GET | /auth/me | Yes | Get current user |
| GET | /trips | Yes | List user's trips |
| POST | /trips | Yes | Create trip |
| GET | /trips/:id | Yes | Get trip with stops |
| PUT | /trips/:id | Yes | Update trip |
| DELETE | /trips/:id | Yes | Delete trip |
| POST | /trips/:id/share | Yes | Toggle public share |
| GET | /trips/shared/:token | No | View shared trip |
| GET | /cities | No | Search cities |
| GET | /activities | No | Search activities |
| GET | /trips/:id/budget | Yes | Budget breakdown |
| POST | /trips/:id/budget/expenses | Yes | Add expense |
| GET | /trips/:id/checklist | Yes | Get checklist |
| POST | /trips/:id/checklist | Yes | Add checklist item |
| GET | /trips/:id/notes | Yes | Get trip notes |
| POST | /trips/:id/notes | Yes | Add note |

## Security Practices

- Passwords hashed with bcrypt (saltRounds=12)
- JWT signed with env secret, expires in 7 days
- .env never committed to Git
- All protected routes verify JWT via middleware
- Login error always generic: "Invalid email or password"
- Password hash never returned in API responses
- SQL injection prevented via Prisma parameterized queries
- CORS restricted to CLIENT_URL
- File uploads validated (image only, max 5MB)

## Git Workflow

Branch naming: `feature/screen-name`, `fix/bug-name`
Commit format: `feat:`, `fix:`, `refactor:`, `style:`
