# AdmitPro - Admission Management System

A modern, full-stack admission management web application built with Next.js 16, TypeScript, Tailwind CSS, Prisma 7, and PostgreSQL.

## Features

- **Authentication & Authorization** - NextAuth.js with JWT, role-based access (Admin/Student)
- **Student Dashboard** - Submit and track admission applications in real-time
- **Admin Dashboard** - Manage applications with analytics, filtering, and bulk operations
- **Multi-step Admission Form** - Validated form with personal info, academics, and guardian details
- **Application Status** - Pending, Accepted, Rejected with admin remarks
- **CSV Export** - Export all applications to CSV
- **Analytics** - Monthly application trends with charts (Recharts)
- **Dark/Light Mode** - Theme toggle with system preference detection
- **Responsive Design** - Mobile-friendly sidebar and layouts
- **Security** - Protected routes, hashed passwords, server-side validation

## Tech Stack

| Technology   | Purpose                |
| ------------ | ---------------------- |
| Next.js 16   | Framework (App Router) |
| TypeScript   | Type safety            |
| Tailwind CSS | Styling                |
| Prisma 7     | ORM + PostgreSQL       |
| NextAuth.js  | Authentication (JWT)   |
| Zod          | Schema validation      |
| Recharts     | Analytics charts       |
| Lucide       | Icons                  |

## Prerequisites

- Node.js 18+
- PostgreSQL 14+
- npm

## Getting Started

### 1. Clone and install

```bash
cd admission-portal
npm install
```

### 2. Set up PostgreSQL

Create a PostgreSQL database:

```bash
createdb admission_portal
```

### 3. Configure environment

Copy the example env file and update the values:

```bash
cp .env.example .env
```

Edit `.env`:

```env
DATABASE_URL="postgresql://postgres:yourpassword@localhost:5432/admission_portal"
AUTH_SECRET="your-super-secret-key-change-in-production"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

Generate a secure AUTH_SECRET:

```bash
npx auth secret
```

### 4. Generate Prisma client

```bash
npx prisma generate
```

### 5. Push schema to database

```bash
npx prisma db push
```

### 6. Seed the database

```bash
npm run db:seed
```

This creates:

- 1 admin user
- 12 student users with sample applications (mix of pending/accepted/rejected)

### 7. Start the dev server

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

## Demo Credentials

| Role    | Email               | Password     |
| ------- | ------------------- | ------------ |
| Admin   | admin@admitpro.com  | admin123     |
| Student | alice@example.com   | student123   |
| Student | bob@example.com     | student123   |
| Student | carol@example.com   | student123   |
| Student | david@example.com   | student123   |
| Student | eve@example.com     | student123   |

## Project Structure

```
├── prisma/
│   ├── schema.prisma          # Database schema
│   ├── seed.ts                # Seed data
│   └── migrations/            # Migrations
├── src/
│   ├── actions/
│   │   ├── auth-actions.ts     # Login/signup server actions
│   │   ├── admin-actions.ts    # Admin operations
│   │   └── admission-actions.ts # Form submission
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login/page.tsx
│   │   │   └── signup/page.tsx
│   │   ├── api/
│   │   │   ├── admin/
│   │   │   │   ├── applications/route.ts
│   │   │   │   ├── stats/route.ts
│   │   │   │   └── ...
│   │   │   └── auth/
│   │   │       ├── [...nextauth]/route.ts
│   │   │       └── signup/route.ts
│   │   ├── dashboard/
│   │   │   ├── admin/
│   │   │   │   ├── page.tsx
│   │   │   │   ├── applications/page.tsx
│   │   │   │   └── analytics/page.tsx
│   │   │   └── student/
│   │   │       ├── page.tsx
│   │   │       └── application/page.tsx
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   ├── forms/
│   │   │   ├── application-form.tsx
│   │   │   ├── student-dashboard.tsx
│   │   │   └── student-application-view.tsx
│   │   ├── layout/
│   │   │   ├── dashboard-shell.tsx
│   │   │   ├── navbar.tsx
│   │   │   ├── sidebar.tsx
│   │   │   └── theme-provider.tsx
│   │   └── ui/
│   │       ├── badge.tsx
│   │       ├── button.tsx
│   │       ├── card.tsx
│   │       ├── confirm-dialog.tsx
│   │       ├── empty-state.tsx
│   │       ├── input.tsx
│   │       ├── modal.tsx
│   │       ├── pagination.tsx
│   │       ├── select.tsx
│   │       ├── skeleton.tsx
│   │       ├── table.tsx
│   │       └── toast-provider.tsx
│   ├── hooks/
│   ├── lib/
│   │   ├── auth.ts
│   │   ├── middleware-guard.ts
│   │   ├── prisma.ts
│   │   └── validations.ts
│   ├── proxy.ts
│   ├── types/
│   │   ├── index.ts
│   │   └── next-auth.d.ts
│   └── utils/
│       └── cn.ts
├── prisma.config.ts
├── .env.example
└── package.json
```

## Available Scripts

```bash
npm run dev          # Start dev server
npm run build        # Production build
npm run start        # Start production server
npm run db:generate  # Generate Prisma client
npm run db:push      # Push schema to DB
npm run db:migrate   # Create migration
npm run db:seed      # Seed database
npm run db:studio    # Open Prisma Studio
```

## API Routes

All admin API routes require authentication with ADMIN role.

| Method | Endpoint                        | Description            |
| ------ | ------------------------------- | ---------------------- |
| GET    | `/api/admin/applications`       | List (paginated)       |
| PATCH  | `/api/admin/applications`       | Update status          |
| GET    | `/api/admin/applications/export`| CSV export             |
| GET    | `/api/admin/applications/monthly` | Monthly stats        |
| GET    | `/api/admin/stats`              | Dashboard stats        |
| POST   | `/api/auth/signup`              | User registration      |
| GET/POST | `/api/auth/[...nextauth]`     | NextAuth endpoints     |
