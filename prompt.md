# Traveloop — Full-Stack Hackathon Project Prompt for Cursor

> **Purpose:** This is a complete specification for building Traveloop, a personalized travel planning web application, for the Odoo Hiring Hackathon. Use this as your master reference. Build everything described here unless marked as optional.

---

## 1. Project Overview

Build a full-stack, multi-screen travel planning application called **Traveloop**. Users can create multi-city trip itineraries, assign activities and budgets to each stop, visualize their journey as a timeline, and share plans publicly.

The project will be evaluated heavily on:
- **Database design** (most important criterion)
- Code modularity and architecture
- Input validation (both frontend AND backend)
- Clean, interactive UI
- Security practices
- Git usage by all team members

---

## 2. Hard Rules from Hackathon Organizers

These are non-negotiable. Violating any of these will hurt your score.

```
DO:
  - Use PostgreSQL or MySQL as the database (local, not cloud)
  - Build a proper REST API backend from scratch
  - Validate inputs on BOTH frontend and backend
  - Use real dynamic data from the database (no hardcoded JSON in final build)
  - Have every team member commit to Git
  - Write clean, modular, well-structured code
  - Use bcrypt for passwords, JWT for sessions
  - Use parameterized queries / ORM to prevent SQL injection

DO NOT:
  - Use Firebase, Supabase, MongoDB Atlas, or any BaaS
  - Use static JSON arrays as the data source in the final app
  - Copy-paste code without understanding it
  - Let only one person manage the entire Git repo
  - Store passwords in plain text
  - Hardcode secrets (JWT_SECRET, DB passwords) in source code
```

---

## 3. Tech Stack

Use exactly this stack unless you have a strong reason to deviate:

| Layer | Technology |
|---|---|
| Frontend | React.js + Vite |
| Styling | Tailwind CSS |
| Backend | Node.js + Express.js |
| Database | PostgreSQL (local instance) |
| ORM | Prisma (preferred) or Sequelize |
| Auth | JWT (`jsonwebtoken`) + bcrypt (`bcryptjs`) |
| Validation | `express-validator` on backend, custom hooks on frontend |
| File uploads | Multer (local disk storage) |
| Charts | Chart.js or Recharts |
| Version control | Git + GitHub (all members must commit) |
| Environment | `.env` file for all secrets — add to `.gitignore` |

---

## 4. Project Folder Structure

Generate this exact structure:

```
traveloop/
├── client/                         # React frontend
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/             # Reusable UI components
│   │   │   ├── common/             # Button, Input, Modal, Toast, Spinner
│   │   │   ├── layout/             # Navbar, Sidebar, PageWrapper
│   │   │   └── charts/             # BudgetPieChart, BudgetBarChart
│   │   ├── pages/                  # One file per screen
│   │   │   ├── AuthPage.jsx        # Login + Signup combined
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── CreateTripPage.jsx
│   │   │   ├── MyTripsPage.jsx
│   │   │   ├── ItineraryBuilderPage.jsx
│   │   │   ├── ItineraryViewPage.jsx
│   │   │   ├── CitySearchPage.jsx
│   │   │   ├── ActivitySearchPage.jsx
│   │   │   ├── BudgetPage.jsx
│   │   │   ├── PackingChecklistPage.jsx
│   │   │   ├── SharedItineraryPage.jsx
│   │   │   ├── ProfilePage.jsx
│   │   │   ├── TripNotesPage.jsx
│   │   │   └── AdminDashboardPage.jsx  # Optional
│   │   ├── hooks/                  # Custom React hooks
│   │   │   ├── useAuth.js
│   │   │   ├── useTrips.js
│   │   │   └── useValidation.js
│   │   ├── services/               # Axios API call functions
│   │   │   ├── api.js              # Axios instance with interceptors
│   │   │   ├── authService.js
│   │   │   ├── tripService.js
│   │   │   ├── cityService.js
│   │   │   └── activityService.js
│   │   ├── context/
│   │   │   └── AuthContext.jsx     # Global auth state
│   │   ├── utils/
│   │   │   ├── validators.js       # Frontend validation functions
│   │   │   └── formatters.js       # Date, currency formatters
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
├── server/                         # Express backend
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js               # Prisma client or pg pool setup
│   │   │   └── env.js              # Validated env vars
│   │   ├── middleware/
│   │   │   ├── authMiddleware.js   # JWT verification
│   │   │   ├── validate.js         # express-validator error handler
│   │   │   └── errorHandler.js     # Global error handler
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   ├── tripRoutes.js
│   │   │   ├── stopRoutes.js
│   │   │   ├── cityRoutes.js
│   │   │   ├── activityRoutes.js
│   │   │   ├── budgetRoutes.js
│   │   │   ├── checklistRoutes.js
│   │   │   ├── noteRoutes.js
│   │   │   └── adminRoutes.js      # Optional
│   │   ├── controllers/            # Business logic, one per route file
│   │   ├── services/               # DB query logic separated from controllers
│   │   ├── validators/             # express-validator rule arrays
│   │   └── app.js                  # Express app setup
│   ├── prisma/
│   │   └── schema.prisma           # Database schema
│   ├── .env
│   ├── .env.example
│   └── package.json
│
├── .gitignore
└── README.md
```

---

## 5. Database Schema (PostgreSQL via Prisma)

This is the most important part. Implement every table with proper relationships, constraints, and indexes.

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id            Int      @id @default(autoincrement())
  name          String   @db.VarChar(100)
  email         String   @unique @db.VarChar(255)
  passwordHash  String   @map("password_hash")
  profilePhoto  String?  @map("profile_photo") @db.VarChar(500)
  createdAt     DateTime @default(now()) @map("created_at")
  updatedAt     DateTime @updatedAt @map("updated_at")

  trips         Trip[]
  notes         TripNote[]
  checklistItems ChecklistItem[]

  @@map("users")
}

model Trip {
  id          Int       @id @default(autoincrement())
  userId      Int       @map("user_id")
  name        String    @db.VarChar(200)
  description String?   @db.Text
  startDate   DateTime  @map("start_date") @db.Date
  endDate     DateTime  @map("end_date") @db.Date
  coverPhoto  String?   @map("cover_photo") @db.VarChar(500)
  totalBudget Decimal?  @map("total_budget") @db.Decimal(10, 2)
  isPublic    Boolean   @default(false) @map("is_public")
  shareToken  String?   @unique @map("share_token") @db.VarChar(100)
  createdAt   DateTime  @default(now()) @map("created_at")
  updatedAt   DateTime  @updatedAt @map("updated_at")

  user        User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  stops       TripStop[]
  notes       TripNote[]
  checklistItems ChecklistItem[]
  expenses    TripExpense[]

  @@map("trips")
}

model City {
  id              Int      @id @default(autoincrement())
  name            String   @db.VarChar(100)
  country         String   @db.VarChar(100)
  region          String?  @db.VarChar(100)
  costIndex       Decimal? @map("cost_index") @db.Decimal(5, 2)  // avg daily cost in USD
  popularityScore Int      @default(0) @map("popularity_score")
  imageUrl        String?  @map("image_url") @db.VarChar(500)
  description     String?  @db.Text

  stops      TripStop[]
  activities Activity[]

  @@map("cities")
}

model TripStop {
  id            Int      @id @default(autoincrement())
  tripId        Int      @map("trip_id")
  cityId        Int      @map("city_id")
  arrivalDate   DateTime @map("arrival_date") @db.Date
  departureDate DateTime @map("departure_date") @db.Date
  orderIndex    Int      @map("order_index")  // for drag-to-reorder
  notes         String?  @db.Text
  createdAt     DateTime @default(now()) @map("created_at")

  trip       Trip     @relation(fields: [tripId], references: [id], onDelete: Cascade)
  city       City     @relation(fields: [cityId], references: [id])
  activities StopActivity[]

  @@map("trip_stops")
}

model Activity {
  id            Int      @id @default(autoincrement())
  cityId        Int      @map("city_id")
  name          String   @db.VarChar(200)
  type          String   @db.VarChar(50)  // "sightseeing" | "food" | "adventure" | "culture" | "shopping"
  description   String?  @db.Text
  estimatedCost Decimal  @map("estimated_cost") @db.Decimal(8, 2)
  durationHours Decimal  @map("duration_hours") @db.Decimal(4, 1)
  imageUrl      String?  @map("image_url") @db.VarChar(500)

  city      City          @relation(fields: [cityId], references: [id])
  stops     StopActivity[]

  @@map("activities")
}

model StopActivity {
  id            Int      @id @default(autoincrement())
  stopId        Int      @map("stop_id")
  activityId    Int      @map("activity_id")
  scheduledDate DateTime @map("scheduled_date") @db.Date
  scheduledTime String?  @map("scheduled_time") @db.VarChar(10)  // "09:00"
  notes         String?  @db.Text
  createdAt     DateTime @default(now()) @map("created_at")

  stop     TripStop @relation(fields: [stopId], references: [id], onDelete: Cascade)
  activity Activity @relation(fields: [activityId], references: [id])

  @@unique([stopId, activityId])
  @@map("stop_activities")
}

model TripExpense {
  id        Int      @id @default(autoincrement())
  tripId    Int      @map("trip_id")
  category  String   @db.VarChar(50)   // "transport" | "stay" | "food" | "activity" | "other"
  label     String   @db.VarChar(200)
  amount    Decimal  @db.Decimal(10, 2)
  date      DateTime @db.Date
  createdAt DateTime @default(now()) @map("created_at")

  trip Trip @relation(fields: [tripId], references: [id], onDelete: Cascade)

  @@map("trip_expenses")
}

model ChecklistItem {
  id        Int     @id @default(autoincrement())
  tripId    Int     @map("trip_id")
  userId    Int     @map("user_id")
  itemName  String  @map("item_name") @db.VarChar(200)
  category  String  @db.VarChar(50)   // "clothing" | "documents" | "electronics" | "toiletries" | "other"
  isPacked  Boolean @default(false) @map("is_packed")
  createdAt DateTime @default(now()) @map("created_at")

  trip Trip @relation(fields: [tripId], references: [id], onDelete: Cascade)
  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@map("checklist_items")
}

model TripNote {
  id        Int      @id @default(autoincrement())
  tripId    Int      @map("trip_id")
  userId    Int      @map("user_id")
  stopId    Int?     @map("stop_id")   // optional: note linked to a specific stop
  content   String   @db.Text
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  trip Trip @relation(fields: [tripId], references: [id], onDelete: Cascade)
  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@map("trip_notes")
}
```

### Seed data to generate

After setting up the schema, seed the database with:
- At least **30 cities** across different countries and regions with realistic cost indices
- At least **5–8 activities per city** across different types
- 2 demo user accounts for testing

---

## 6. Environment Variables

Create `server/.env` with:

```env
DATABASE_URL="postgresql://postgres:yourpassword@localhost:5432/traveloop"
JWT_SECRET="your-very-long-random-secret-key-here"
JWT_EXPIRES_IN="7d"
PORT=5000
NODE_ENV=development
CLIENT_URL="http://localhost:5173"
```

Create `server/.env.example` (committed to Git — no real values):

```env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/traveloop"
JWT_SECRET="your-jwt-secret"
JWT_EXPIRES_IN="7d"
PORT=5000
NODE_ENV=development
CLIENT_URL="http://localhost:5173"
```

---

## 7. API Endpoints

Build all of these. Every protected route must verify the JWT token via `authMiddleware`.

### Auth — `/api/auth`

```
POST   /api/auth/signup          → Register new user
POST   /api/auth/login           → Login, return JWT
POST   /api/auth/forgot-password → Send reset link (or return token for hackathon)
GET    /api/auth/me              → [protected] Return current user profile
```

### Trips — `/api/trips`

```
GET    /api/trips                → [protected] Get all trips for logged-in user
POST   /api/trips                → [protected] Create new trip
GET    /api/trips/:id            → [protected] Get trip details with stops + activities
PUT    /api/trips/:id            → [protected] Update trip
DELETE /api/trips/:id            → [protected] Delete trip
GET    /api/trips/shared/:token  → [public] Get public trip by share token
POST   /api/trips/:id/share      → [protected] Generate/toggle share token
```

### Stops — `/api/trips/:tripId/stops`

```
GET    /api/trips/:tripId/stops              → [protected] Get all stops for a trip
POST   /api/trips/:tripId/stops              → [protected] Add a stop to a trip
PUT    /api/trips/:tripId/stops/:stopId      → [protected] Update stop dates/order
DELETE /api/trips/:tripId/stops/:stopId      → [protected] Remove stop
PUT    /api/trips/:tripId/stops/reorder      → [protected] Reorder stops (body: [{id, orderIndex}])
```

### Stop Activities — `/api/stops/:stopId/activities`

```
GET    /api/stops/:stopId/activities              → [protected] Get activities for a stop
POST   /api/stops/:stopId/activities              → [protected] Add activity to stop
DELETE /api/stops/:stopId/activities/:activityId  → [protected] Remove activity from stop
```

### Cities — `/api/cities`

```
GET    /api/cities               → [public] Search/list cities (query: ?search=paris&region=europe)
GET    /api/cities/:id           → [public] Get city detail with activities
```

### Activities — `/api/activities`

```
GET    /api/activities           → [public] Search activities (query: ?cityId=1&type=food&maxCost=50)
GET    /api/activities/:id       → [public] Get activity detail
```

### Budget — `/api/trips/:tripId/budget`

```
GET    /api/trips/:tripId/budget          → [protected] Get full budget breakdown
POST   /api/trips/:tripId/expenses        → [protected] Add expense
DELETE /api/trips/:tripId/expenses/:id    → [protected] Delete expense
```

### Checklist — `/api/trips/:tripId/checklist`

```
GET    /api/trips/:tripId/checklist        → [protected] Get all checklist items
POST   /api/trips/:tripId/checklist        → [protected] Add checklist item
PUT    /api/trips/:tripId/checklist/:id    → [protected] Toggle isPacked / update item
DELETE /api/trips/:tripId/checklist/:id    → [protected] Delete item
DELETE /api/trips/:tripId/checklist/reset  → [protected] Uncheck all items
```

### Notes — `/api/trips/:tripId/notes`

```
GET    /api/trips/:tripId/notes        → [protected] Get all notes for trip
POST   /api/trips/:tripId/notes        → [protected] Add note
PUT    /api/trips/:tripId/notes/:id    → [protected] Update note
DELETE /api/trips/:tripId/notes/:id    → [protected] Delete note
```

### Admin (Optional) — `/api/admin`

```
GET    /api/admin/stats          → [admin only] Platform stats
GET    /api/admin/users          → [admin only] User list with trip counts
```

---

## 8. Validation Rules (Implement on Both Frontend AND Backend)

### Signup

| Field | Rules | Error message |
|---|---|---|
| name | Required, 2–100 chars, letters/spaces only | "Name must be at least 2 characters" |
| email | Required, valid email regex, max 255 chars, unique in DB | "Please enter a valid email address" / "Email already registered" |
| password | Required, min 8 chars | "Password must be at least 8 characters" |
| confirmPassword | Must match password (frontend only) | "Passwords do not match" |

### Login

| Field | Rules | Error message |
|---|---|---|
| email | Required, valid format | "Please enter a valid email address" |
| password | Required | "Password is required" |
| Wrong credentials | Never reveal which field is wrong | "Invalid email or password" |

### Create Trip

| Field | Rules |
|---|---|
| name | Required, 2–200 chars |
| startDate | Required, must be today or future |
| endDate | Required, must be after startDate |
| description | Optional, max 1000 chars |
| totalBudget | Optional, must be positive number |

### Add Stop

| Field | Rules |
|---|---|
| cityId | Required, must exist in cities table |
| arrivalDate | Required, must be within trip date range |
| departureDate | Required, must be after arrivalDate, within trip range |

### General rules for all inputs

- Trim whitespace from all string fields before saving
- Sanitize inputs — strip HTML tags
- Return specific field-level errors, not generic "something went wrong"
- Return HTTP 422 for validation errors with a `fields` array in the response body

---

## 9. Authentication Flow

```
Signup flow:
  1. FE validates all fields
  2. POST /api/auth/signup
  3. BE: validate inputs → check email uniqueness → hash password (bcrypt, rounds=12) →
     insert user → generate JWT → return token + user (without passwordHash)
  4. FE: store token in localStorage → redirect to /dashboard

Login flow:
  1. FE validates fields
  2. POST /api/auth/login
  3. BE: find user by email → bcrypt.compare(password, hash) →
     if fail: return 401 "Invalid email or password" (same message always) →
     if pass: generate JWT → return token + user
  4. FE: store token → redirect to /dashboard

Protected route flow:
  1. FE: attach token as Authorization: Bearer <token> header (via Axios interceptor)
  2. BE authMiddleware: verify JWT → attach req.user → call next()
  3. If token missing/invalid: return 401

Logout:
  1. FE: remove token from localStorage → redirect to /
```

---

## 10. Screen-by-Screen Specifications

### Screen 1 — Login / Signup (`/` or `/auth`)

**Components to build:**
- Mode toggle (Login / Sign up tabs)
- Full name field (signup only) — letters + spaces only
- Email field — live regex validation
- Password field — show/hide toggle, strength meter (signup)
- Confirm password field (signup only) — match validation
- "Forgot password?" link (login only)
- Submit button — disabled until all valid, shows loading state
- Toast notifications for success/error
- Link to switch between modes

**Behavior:**
- Clear all fields when switching between Login/Signup modes
- On successful login → redirect to `/dashboard`
- On successful signup → redirect to `/dashboard`
- On error → show toast + highlight erroneous fields with red border + error message below

---

### Screen 2 — Dashboard / Home (`/dashboard`)

**Components to build:**
- Welcome banner with user's name ("Good morning, Aarav!")
- "Plan New Trip" CTA button → navigates to `/trips/create`
- Recent trips section — shows last 3 trips as cards (name, dates, destination count)
- Recommended cities section — shows 6 cities from DB ordered by popularity_score DESC
- Budget highlights — sum of all trip budgets, count of upcoming trips
- Navbar with links to: Dashboard, My Trips, Profile

**Data to fetch:**
- `GET /api/trips` → filter to last 3
- `GET /api/cities?limit=6&sort=popularity` → recommended cities

---

### Screen 3 — Create Trip (`/trips/create`)

**Components to build:**
- Trip name input (required)
- Start date picker (required, min = today)
- End date picker (required, min = startDate + 1 day)
- Description textarea (optional, max 1000 chars, character count display)
- Cover photo upload (optional) — preview shown after selection
- Total budget input (optional, numeric, positive)
- Save button with loading state
- Cancel button → navigate back

**Behavior:**
- Disable end date if start date not yet chosen
- Auto-calculate trip duration in days and show it: "7 days"
- On save → POST /api/trips → redirect to `/trips/:id/builder`

---

### Screen 4 — My Trips (`/trips`)

**Components to build:**
- Search/filter bar (filter by name or date range)
- Trip cards grid — each card shows:
  - Cover photo (or placeholder)
  - Trip name
  - Date range (formatted: "Dec 10 – Dec 20, 2025")
  - Number of stops (e.g., "3 cities")
  - Total budget
  - Status badge: "Upcoming" / "Ongoing" / "Completed"
  - Action buttons: View, Edit, Delete, Share
- Empty state when no trips exist
- Confirm dialog before delete

**Behavior:**
- Delete → DELETE /api/trips/:id → remove card from list (optimistic update)
- Share toggle → POST /api/trips/:id/share → show shareable link in modal
- Clicking View → navigate to `/trips/:id/view`
- Clicking Edit → navigate to `/trips/:id/builder`

---

### Screen 5 — Itinerary Builder (`/trips/:id/builder`)

**Components to build:**
- Trip header (name, date range, edit button)
- "Add Stop" button → opens city search modal
- Stop cards (ordered by orderIndex):
  - City name + country flag or name
  - Arrival → Departure dates
  - Activities count
  - "Add Activities" button
  - Drag handle for reordering (or up/down buttons)
  - Delete stop button
- Activity list per stop — each item shows activity name, type, cost, duration
- "Add Activity" button → opens activity search modal
- Total estimated cost (sum of all activities across all stops)
- "View Itinerary" button → navigates to view screen

**Behavior:**
- Reorder stops → PUT /api/trips/:tripId/stops/reorder with new order array
- Remove activity → DELETE /api/stops/:stopId/activities/:activityId
- All changes are persisted to DB immediately (no "save draft" — auto-save on each action)

---

### Screen 6 — Itinerary View (`/trips/:id/view`)

**Components to build:**
- Trip header with share button
- View mode toggle: "Timeline" | "By City"
- Timeline view: chronological day-by-day layout
  - Day header: "Day 1 — Mon, Dec 10" + city name
  - Activity blocks: time, name, type badge, cost, duration
- City view: grouped by stop, then by day within stop
- Total trip cost summary at bottom
- "Edit" button → back to builder

---

### Screen 7 — City Search (modal or `/cities`)

**Components to build:**
- Search input (live search, debounced 300ms)
- Filter by region/country (dropdown)
- City result cards:
  - City name + country
  - Cost index (shown as "~$X/day")
  - Popularity badge
  - "Add to Trip" button
- Pagination or "load more"

**Data:** `GET /api/cities?search=&region=&page=1&limit=12`

---

### Screen 8 — Activity Search (modal or `/activities`)

**Components to build:**
- Filter bar: Type (sightseeing/food/adventure/culture/shopping), Max cost, Duration
- Activity cards:
  - Activity name
  - Type badge (color-coded)
  - Estimated cost
  - Duration
  - Short description
  - "Add to Stop" button
- Selected activities counter

**Data:** `GET /api/activities?cityId=&type=&maxCost=&maxDuration=`

---

### Screen 9 — Budget & Cost Breakdown (`/trips/:id/budget`)

**Components to build:**
- Total budget vs total estimated cost comparison bar
- Pie chart — breakdown by category: Transport, Stay, Food, Activities, Other
- Bar chart — cost per day across the trip duration
- Expense table — list of all expenses with category, label, amount, date, delete button
- "Add Expense" form: category dropdown, label, amount, date
- "Over budget" alert banner if total expenses exceed totalBudget
- Average daily cost calculated and displayed

**Data:**
- `GET /api/trips/:id/budget` → returns categorized totals + expense list
- `POST /api/trips/:id/expenses` → add expense
- `DELETE /api/trips/:id/expenses/:expenseId` → remove expense

---

### Screen 10 — Packing Checklist (`/trips/:id/checklist`)

**Components to build:**
- Category tabs: All, Clothing, Documents, Electronics, Toiletries, Other
- Checklist items — each row:
  - Checkbox (toggles isPacked)
  - Item name
  - Category badge
  - Delete button
- "Add Item" input + category selector + Add button
- Progress bar: "X of Y items packed"
- "Reset All" button → unchecks all items
- "Mark All Packed" button

---

### Screen 11 — Shared Public Itinerary (`/share/:token`)

**Components to build:**
- Read-only itinerary view (no edit buttons)
- Trip header: name, dates, cover photo
- Stop list with activities (same layout as view screen)
- "Copy This Trip" button → if logged in: duplicates trip to user's account; if not: prompts login
- Social share buttons (copy link, WhatsApp share)
- "Plan Your Own Trip" CTA → links to signup

**Data:** `GET /api/trips/shared/:token` (no auth required)

---

### Screen 12 — User Profile & Settings (`/profile`)

**Components to build:**
- Profile photo (circular) with "Change Photo" button (file upload)
- Editable fields: Full name, Email (requires password confirmation to change)
- Language preference dropdown (even if just UI — stored in DB)
- Saved destinations list (cities the user has visited across all trips)
- "Change Password" section: current password + new password + confirm
- "Delete Account" button with confirmation modal (type "DELETE" to confirm)
- Save Changes button

---

### Screen 13 — Trip Notes / Journal (`/trips/:id/notes`)

**Components to build:**
- Note list sorted by createdAt DESC — each item shows:
  - Content preview (first 100 chars)
  - Linked stop (if any) — e.g., "Paris stop"
  - Timestamp (formatted: "2 hours ago")
  - Edit / Delete buttons
- "Add Note" text area + optional stop selector + Save button
- Edit mode: inline editing with Save / Cancel
- Empty state illustration when no notes exist

---

### Screen 14 — Admin Dashboard (`/admin`) — Optional

**Components to build:**
- Stats row: Total users, Total trips, Total cities, Total activities
- Table: Top 10 most-used cities (city name, trip count)
- Bar chart: Trips created per day (last 30 days)
- User table: id, name, email, trip count, joined date, Suspend button
- Access: only users where `isAdmin = true` (add `isAdmin Boolean @default(false)` to User model)

---

## 11. Frontend Architecture Rules

```javascript
// services/api.js — Axios instance with JWT interceptor
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/auth';
    }
    return Promise.reject(err);
  }
);

export default api;
```

```javascript
// context/AuthContext.jsx — Global auth state
// Provide: user, token, login(token, user), logout(), isAuthenticated
// Persist: store token in localStorage, decode on app load
```

```javascript
// Route protection pattern in App.jsx
// Use a <ProtectedRoute> wrapper that checks isAuthenticated
// Redirect to /auth if not logged in
// Redirect to /dashboard if already logged in and trying to access /auth
```

---

## 12. Backend Architecture Rules

```javascript
// Middleware: authMiddleware.js
// Verify JWT, attach req.user = { id, email, name }
// Return 401 if token missing or invalid

// Pattern: controllers call services, services call Prisma
// Controller handles HTTP req/res
// Service handles DB logic (testable independently)

// Error handler: all async route handlers wrapped in try/catch
// Use a helper: const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next)

// Global error handler in app.js:
// app.use((err, req, res, next) => { res.status(err.status || 500).json({ error: err.message }) })
```

---

## 13. UI/UX Requirements

### Color scheme (pick one and be consistent):

```
Primary:   #1D9E75   (teal-green — travel/adventure feel)
Secondary: #185FA5   (blue)
Accent:    #EF9F27   (amber — highlights, badges)
Danger:    #E24B4A   (red)
Background: #F8F9FA
Text:      #1A1A1A
Muted:     #6B7280
```

### Typography:
- Font: Inter or Poppins (import from Google Fonts)
- Headings: 500–600 weight
- Body: 400 weight, 16px, line-height 1.6

### Component standards:
- All inputs: 44px height, 12px border-radius, visible focus ring
- All buttons: consistent padding (10px 20px), border-radius 8px
- Cards: white background, 1px border (#E5E7EB), 12px border-radius, 20px padding
- Error states: red (#E24B4A) border + light red background (#FEF2F2) + error message below
- Success states: green (#1D9E75) border + message below
- Loading: spinner component on buttons and full-page loader for route transitions
- Empty states: illustration + heading + CTA button (don't show blank white space)
- Responsive: must work on both desktop (1280px) and mobile (375px)

### Navigation:
- Sidebar on desktop, bottom nav bar on mobile
- Navbar items: Dashboard, My Trips, Profile, Logout
- Active state clearly highlighted
- Breadcrumbs on deep pages (e.g., Trip > Builder > Add Stop)

---

## 14. Security Checklist

Implement every item before submission:

- [ ] Passwords hashed with bcrypt (saltRounds = 12)
- [ ] JWT signed with strong secret from `.env`, expires in 7 days
- [ ] `.env` in `.gitignore` — never committed to Git
- [ ] All protected routes check JWT via middleware
- [ ] Login error message is always generic: "Invalid email or password"
- [ ] Password hash never returned in any API response
- [ ] SQL injection prevented via Prisma parameterized queries (no raw string interpolation)
- [ ] Input sanitized: trimmed, HTML stripped, correct types enforced
- [ ] CORS configured: allow only `CLIENT_URL` in production
- [ ] File uploads: validate file type (image only) and max size (5MB)
- [ ] Admin routes check `req.user.isAdmin === true`

---

## 15. Git Workflow

Every team member must follow this:

```bash
# Branch naming
feature/login-signup
feature/dashboard
feature/itinerary-builder
feature/budget-screen
fix/validation-bug

# Commit message format
feat: add login form with validation
feat: implement trip creation API
fix: correct date range validation for stops
refactor: extract trip service from controller
style: improve mobile navigation layout

# Workflow
git checkout -b feature/your-feature
# make changes
git add .
git commit -m "feat: your feature description"
git push origin feature/your-feature
# open pull request → review → merge to main
```

---

## 16. README.md Requirements

The README must include:

```markdown
# Traveloop

## Team Members
- Name 1 (GitHub: @handle) — Screens: Dashboard, My Trips
- Name 2 (GitHub: @handle) — Screens: Auth, Profile
...

## Tech Stack
...

## Setup Instructions

### Prerequisites
- Node.js v18+
- PostgreSQL 14+

### Backend
cd server
cp .env.example .env
# Fill in your DATABASE_URL and JWT_SECRET
npm install
npx prisma migrate dev --name init
npx prisma db seed
npm run dev

### Frontend
cd client
npm install
npm run dev

## Features Implemented
...

## Database Schema
...

## API Documentation
...
```

---

## 17. Demo Presentation Structure

Each team member should own at least one of these:

| Section | Content | Duration |
|---|---|---|
| Intro | What Traveloop is, the problem it solves | 1 min |
| Auth demo | Sign up, login, validation errors | 1 min |
| Core flow | Create trip → Add stops → Add activities | 2 min |
| Budget | Show budget breakdown, add expense, over-budget alert | 1 min |
| Sharing | Generate public link, open shared view | 1 min |
| DB design | Walk through schema on screen, explain relationships | 2 min |
| Code quality | Show validation middleware, modular structure, JWT | 1 min |
| Q&A | Be ready to explain any line of code you wrote | open |

---

## 18. Priority Build Order

Build in this exact order to ensure a working demo even if time runs out:

```
Phase 1 — Core (must work)
  1. DB schema setup + seed data
  2. Auth: signup, login, JWT middleware
  3. Trip CRUD API + My Trips screen
  4. Create Trip screen
  5. Dashboard screen

Phase 2 — Main features (should work)
  6. City search API + modal
  7. Itinerary builder (stops + activities)
  8. Itinerary view screen
  9. Budget breakdown screen

Phase 3 — Polish (try to include)
  10. Packing checklist
  11. Public share link + shared view
  12. Trip notes
  13. User profile + settings

Phase 4 — Bonus (if time permits)
  14. Admin dashboard
  15. Drag-to-reorder stops
  16. Activity/city images
  17. Mobile-optimized layout
```

---

*Build modular. Validate everything. Make the database schema your strongest asset. Every team member commits. Good luck.*
