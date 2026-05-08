# MediQueue — Hospital Queue Optimizer

A real-time intelligent queue management system for hospitals. Patients book tokens, the system dynamically prioritizes by urgency, predicts wait times, and updates all clients in real-time via Socket.io.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14 (App Router), TypeScript, Tailwind CSS |
| Backend | Node.js, Express, TypeScript |
| Database | MongoDB (local) |
| Realtime | Socket.io |

---

## Project Structure

```
hospital-queue/
├── server/                  # Express backend
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.ts        # MongoDB connection
│   │   │   └── socket.ts    # Socket.io setup
│   │   ├── controllers/
│   │   │   └── patientController.ts
│   │   ├── middleware/
│   │   │   └── errorHandler.ts
│   │   ├── models/
│   │   │   └── Patient.ts
│   │   ├── routes/
│   │   │   └── patientRoutes.ts
│   │   ├── scripts/
│   │   │   └── seed.ts      # Sample data seeder
│   │   ├── services/
│   │   │   └── queueService.ts
│   │   └── index.ts         # Entry point
│   ├── package.json
│   └── tsconfig.json
│
└── client/                  # Next.js frontend
    ├── src/
    │   ├── app/
    │   │   ├── page.tsx         # Landing page (/)
    │   │   ├── book/page.tsx    # Book token (/book)
    │   │   ├── queue/page.tsx   # Live queue (/queue)
    │   │   ├── admin/page.tsx   # Admin dashboard (/admin)
    │   │   ├── layout.tsx
    │   │   └── globals.css
    │   ├── components/
    │   │   ├── layout/Navbar.tsx
    │   │   ├── queue/PatientCard.tsx
    │   │   └── ui/
    │   │       ├── StatCard.tsx
    │   │       ├── EmptyState.tsx
    │   │       └── ConnectionBadge.tsx
    │   ├── lib/
    │   │   ├── api.ts           # API client
    │   │   ├── useSocket.ts     # Socket.io hook
    │   │   └── utils.ts         # Helpers
    │   └── types/index.ts
    ├── package.json
    └── next.config.js
```

---

## Setup Instructions

### Prerequisites

- Node.js 18+
- MongoDB running locally on port 27017
- npm or yarn

---

### Step 1: Install Dependencies

```bash
# Install server dependencies
cd hospital-queue/server
npm install

# Install client dependencies
cd ../client
npm install
```

---

### Step 2: Configure Environment Variables

**Server:**
```bash
cd hospital-queue/server
cp .env.example .env
```

Contents of `server/.env`:
```
PORT=4000
MONGODB_URI=mongodb://localhost:27017/hospital-queue
CLIENT_URL=http://localhost:3000
NODE_ENV=development
```

**Client:**
```bash
cd hospital-queue/client
cp .env.local.example .env.local
```

Contents of `client/.env.local`:
```
NEXT_PUBLIC_API_URL=http://localhost:4000
NEXT_PUBLIC_SOCKET_URL=http://localhost:4000
```

---

### Step 3: Run MongoDB

Make sure MongoDB is running locally:

```bash
# macOS (with Homebrew)
brew services start mongodb-community

# Ubuntu/Linux
sudo systemctl start mongod

# Windows
net start MongoDB

# Or run directly
mongod --dbpath /data/db
```

Verify: `mongosh` → should connect to `mongodb://localhost:27017`

---

### Step 4: Seed Sample Data (Optional)

```bash
cd hospital-queue/server
npm run seed
```

This adds 7 sample patients to the queue with varying priorities.

---

### Step 5: Run the Backend

```bash
cd hospital-queue/server
npm run dev
```

Server starts at: `http://localhost:4000`

You should see:
```
✅ MongoDB connected: mongodb://localhost:27017/hospital-queue
🚀 Server running on http://localhost:4000
🔌 Socket.io ready
```

---

### Step 6: Run the Frontend

In a new terminal:

```bash
cd hospital-queue/client
npm run dev
```

App starts at: `http://localhost:3000`

---

## Pages

| Route | Description |
|-------|-------------|
| `/` | Landing page with feature overview |
| `/book` | Patient token booking form |
| `/queue` | Live queue view (socket-powered) |
| `/admin` | Admin dashboard with controls |

---

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/patient` | Add patient to queue |
| `GET` | `/api/queue` | Get full sorted queue |
| `POST` | `/api/next` | Call next patient |
| `POST` | `/api/complete` | Mark active patient as completed |
| `GET` | `/api/stats` | Get queue statistics |

### POST /api/patient
```json
{
  "name": "Rajesh Kumar",
  "age": 67,
  "emergency": false
}
```

---

## Priority System

| Condition | Score |
|-----------|-------|
| Emergency = true | +5 |
| Age > 60 | +2 |

Queue is sorted by: `priorityScore DESC`, then `createdAt ASC`

---

## Socket.io Events

| Event | Direction | Payload |
|-------|-----------|---------|
| `queueUpdated` | Server → Client | Full queue object |
| `patientCalled` | Server → Client | `{ patient, message }` |

---

## Troubleshooting

**"Cannot connect to server"** — Make sure backend is running on port 4000 and MongoDB is up.

**CORS errors** — Ensure `CLIENT_URL=http://localhost:3000` in server `.env`.

**Socket not connecting** — Check `NEXT_PUBLIC_SOCKET_URL=http://localhost:4000` in client `.env.local`.

**MongoDB not found** — Run `mongod` or start the MongoDB service.
