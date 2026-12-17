# Resolve - University Student Feedback & Complaint Management System

A full-stack web application for managing university student feedback, complaints, and service quality. Built with FastAPI (Python) backend and Next.js (TypeScript) frontend.

## 🏗️ Architecture

### Backend
- **Framework**: FastAPI
- **ORM**: Prisma (Python client)
- **Database**: SQLite
- **Authentication**: bcrypt password hashing, httpOnly cookie-based sessions
- **API Endpoints**:
  - `POST /api/auth/verify` - User login
  - `POST /api/auth/signup` - Student registration
  - `GET /api/complaints` - List complaints (with filters)
  - `POST /api/complaints` - Create complaint
  - `GET /api/complaints/{id}` - Get complaint details
  - `PATCH /api/complaints/{id}/status` - Update complaint status
  - `POST /api/complaints/{id}/response` - Add staff response
  - `PUT /api/complaints/{id}` - Update complaint details
  - `GET /api/categories` - List categories
  - `GET /api/departments` - List departments
  - `GET /api/reports/summary` - Summary statistics
  - `GET /api/reports/by-department` - Department breakdown
  - `GET /api/reports/by-category` - Category breakdown
  - `GET /api/reports/over-time` - Complaints over time
  - `GET /api/analysis/keywords` - Top keyword analysis
  - `POST /api/analysis/suggest-category` - Category suggestion
  - `GET /api/analysis/similar/{id}` - Similar complaints

### Frontend
- **Framework**: Next.js 16.5.3 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **UI Theme**: Dark theme with panel lighting, grain texture, and hexagon logo
- **Authentication**: Cookie-based via Next.js API routes
- **AI Features**: Vercel AI SDK with Google Gemini 2.5 Flash for staff AI agent

## 📁 Project Structure

```
Project 3/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma          # Database schema
│   │   └── data.db                # SQLite database
│   ├── routers/
│   │   ├── auth.py                # Authentication endpoints
│   │   ├── complaints.py          # Complaint CRUD
│   │   ├── categories.py          # Category lookup
│   │   ├── departments.py         # Department lookup
│   │   ├── reports.py             # Analytics reports
│   │   └── analysis.py            # Text analysis
│   ├── auth.py                    # Auth utilities
│   ├── database.py                # Database connection
│   ├── main.py                    # FastAPI app entry
│   ├── requirements.txt           # Python dependencies
│   ├── seed.py                    # Database seeding script
│   └── .env                       # Environment variables
│
└── frontend/
    ├── app/
    │   ├── analytics/
    │   │   ├── page.tsx           # Analytics page (wrapper)
    │   │   └── AnalyticsContent.tsx # Analytics client component
    │   ├── agent/
    │   │   └── page.tsx           # AI Agent chat interface (staff only)
    │   ├── api/
    │   │   ├── auth/
    │   │   │   ├── login/route.ts  # Login proxy
    │   │   │   ├── logout/route.ts # Logout
    │   │   │   ├── me/route.ts     # Get current user
    │   │   │   └── signup/route.ts # Signup proxy
    │   │   └── agent/
    │   │       └── route.ts       # AI Agent API
    │   ├── complaints/
    │   │   ├── page.tsx           # Complaints page (wrapper)
    │   │   └── ComplaintsContent.tsx # Complaints client component
    │   ├── dashboard/
    │   │   └── page.tsx           # Dashboard page
    │   ├── login/
    │   │   └── page.tsx           # Login page
    │   ├── signup/
    │   │   └── page.tsx           # Signup page
    │   ├── globals.css            # Global styles
    │   ├── layout.tsx             # Root layout
    │   ├── page.tsx               # Root redirect to /login
    │   ├── proxy.ts               # Route protection middleware
    │   └── resolve.css            # Resolve design system
    ├── components/
    │   ├── HexagonLogo.tsx        # Hexagon logo component
    │   └── Sidebar.tsx           # Sidebar navigation
    ├── lib/
    │   └── api.ts                 # API helper functions
    ├── .env.local                 # Frontend environment variables
    ├── package.json              # Node dependencies
    └── next.config.ts            # Next.js configuration
```

## 🚀 Setup & Installation

### Prerequisites
- Python 3.14
- Node.js 18+
- npm or pnpm

### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Create virtual environment (recommended):**
   ```bash
   python -m venv venv
   # Windows:
   venv\Scripts\activate
   # Linux/Mac:
   source venv/bin/activate
   ```

3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Configure environment:**
   The `.env` file should already exist with:
   ```
   DATABASE_URL=file:./data.db
   ```

5. **Initialize database:**
   ```bash
   prisma db push
   ```

6. **Seed database with demo data:**
   ```bash
   python seed.py
   ```
   This creates:
   - 10 users (1 admin, 3 staff, 6 students)
   - 7 categories
   - 6 departments
   - 20 sample complaints

7. **Start backend server:**
   ```bash
   python -m uvicorn main:app --reload --port 8000
   ```
   Backend will run at `http://localhost:8000`

### Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment:**
   Create or edit `.env.local`:
   ```
   # Backend API URL
   NEXT_PUBLIC_API_URL=http://localhost:8000
   
   # Google Gemini API Key (for AI Agent)
   GOOGLE_GENERATIVE_AI_API_KEY=your_api_key_here
   ```
   
   To get a Gemini API key:
   - Visit https://makersuite.google.com/app/apikey
   - Create a new API key
   - Add it to `.env.local`

4. **Start frontend dev server:**
   ```bash
   npm run dev
   ```
   Frontend will run at `http://localhost:3000`

## 👥 Demo Credentials

### Staff Account
- **Username**: `admin`
- **Password**: `admin123`
- **Access**: Dashboard, Complaints, Analytics, AI Agent

### Student Account
- **Username**: `student1`
- **Password**: `student123`
- **Access**: Dashboard, Complaints (own only)

## 🔐 Authentication Flow

1. **Login**: User enters credentials on `/login`
2. **Proxy**: Next.js `/api/auth/login` calls FastAPI `/api/auth/verify`
3. **Cookie**: Backend validates and returns user ID
4. **Session**: Next.js sets `user_id` httpOnly cookie (7 days)
5. **Protection**: `proxy.ts` middleware protects routes:
   - `/dashboard`, `/complaints` - require authentication
   - `/analytics`, `/agent` - require staff role
6. **Logout**: `/api/auth/logout` clears the cookie

## 📊 Features

### For Students
- **Dashboard**: View complaint statistics, submit new complaints
- **Complaints**: List, search, filter, and track own complaints
- **Detail View**: View complaint status, history, and staff responses

### For Staff
- **Dashboard**: View all complaint statistics, submit complaints
- **Complaints**: View all complaints, change status, add responses
- **Analytics**: View reports by department, category, time, and keyword analysis
- **AI Agent**: Chat interface powered by Gemini to analyze complaints and suggest resolutions

### UI Features
- Dark theme with panel lighting effects
- Hexagon dot logo
- Collapsible sidebar (auto-hides after 5 seconds)
- Responsive design
- Real-time data fetching
- Modal for complaint details

## 🎨 Design System

The app uses a custom design system defined in `resolve.css`:

- **Colors**: Dark background (`#0b0c0e`), panel gradients, accent colors (ice blue, green, amber)
- **Typography**: Geist Sans font
- **Components**: Cards, buttons, inputs, tables, pills, modals
- **Effects**: Scattered light overlay, grain texture

## 🔧 API Reference

### Authentication
- `POST /api/auth/verify` - Validate credentials
- `POST /api/auth/signup` - Create student account

### Complaints
- `GET /api/complaints?studentId={id}` - List complaints (filtered)
- `POST /api/complaints` - Create complaint
- `GET /api/complaints/{id}` - Get complaint with relations
- `PATCH /api/complaints/{id}/status` - Update status with history
- `POST /api/complaints/{id}/response` - Add staff response

### Reports
- `GET /api/reports/summary` - Total by status
- `GET /api/reports/by-department` - Department breakdown
- `GET /api/reports/by-category` - Category breakdown
- `GET /api/reports/over-time` - Daily submission counts

### Analysis
- `GET /api/analysis/keywords` - Top 20 keywords
- `POST /api/analysis/suggest-category` - Category from description
- `GET /api/analysis/similar/{id}` - Similar complaints

## 🐛 Troubleshooting

### Backend Issues
- **Prisma errors**: Run `prisma db push` to sync schema
- **Port already in use**: Change port in uvicorn command
- **Database locked**: Ensure only one server instance is running

### Frontend Issues
- **Build errors**: Clear `.next` folder: `rm -rf .next`
- **Module not found**: Run `npm install`
- **API connection fails**: Verify backend is running and `.env.local` URL is correct

### AI Agent Issues
- **API key error**: Verify `GOOGLE_GENERATIVE_AI_API_KEY` in `.env.local`
- **Rate limiting**: Gemini has rate limits; wait and retry
- **Not responding**: Check browser console for errors

## 📝 Notes

- The project uses Prisma Python client (`prisma-client-py`)
- Database is SQLite (`data.db`) - easy to reset by deleting and re-seeding
- Authentication uses httpOnly cookies for security
- Staff can view all complaints; students only see their own
- Analytics and AI Agent are staff-only features
- Sidebar auto-hides after 5 seconds of inactivity; collapse button at bottom

## 🚀 Deployment

### Backend (Production)
1. Use PostgreSQL instead of SQLite
2. Set proper environment variables
3. Use a production ASGI server (Gunicorn + Uvicorn)
4. Enable HTTPS

### Frontend (Production)
1. Run `npm run build`
2. Run `npm start`
3. Set `NEXT_PUBLIC_API_URL` to production backend URL
4. Deploy to Vercel, Netlify, or similar

## 📄 License

This is a university project for demonstration purposes.
