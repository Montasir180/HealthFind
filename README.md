# HealthFind

**Find the Right Doctor. Get the Right Care.**

HealthFind is a multi-role healthcare platform built with Next.js (App Router),
JavaScript, Tailwind CSS, MongoDB (native driver), and Better Auth.

## Roles & Dashboards

| Role | Dashboard | Highlights |
| --- | --- | --- |
| Patient | `/dashboard/patient` | Appointments (search/filter/cancel), medical history, prescriptions, favorite doctors, profile, settings |
| Doctor (operator) | `/dashboard/operator` | Appointment requests (accept/reject/complete), patient queue, weekly availability, prescriptions, earnings (activity counts until payments launch), analytics |
| Clinic (operator) | `/dashboard/operator` | Associated doctors, clinic appointments, patients, departments, analytics |
| Admin | `/dashboard/admin` | Users, doctor/clinic verification, appointments, departments, reviews moderation, transactions (placeholder until payments), analytics, settings + audit trail |

`/dashboard/doctor` and `/dashboard/clinic` redirect to the operator dashboard,
which renders the doctor- or clinic-specific experience based on the signed-in
operator's `operatorType`.

## Tech Stack

- Next.js 16 (App Router, Turbopack, Cache Components)
- React 19, Tailwind CSS v4, Lucide icons, Sonner toasts, Framer Motion (marketing sections)
- MongoDB Atlas via the native driver
- Better Auth (email/password) with server-side role assignment:
  `patient`, `operator` (`doctor`/`clinic`, with `operatorStatus`), `admin`

## Getting Started

```bash
npm install
npm run dev
```

Create `.env.local` (never commit it):

```env
MONGODB_URI=
MONGODB_DB=
BETTER_AUTH_URL=http://localhost:3000
BETTER_AUTH_SECRET=
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

```bash
npm run dev     # development server
npm run build   # production build
npm run start   # production server
npm run lint    # ESLint
```

## Architecture Notes

- UI pages: `src/app/dashboard/**/page.js` (server components with
  searchParams filtering + pagination wherever practical)
- API route handlers: `src/app/api/**/route.js` — never mixed with pages in
  the same segment. Responses follow `{ success, data?, message? }`.
- Authorization is always server-side from the Better Auth session; client
  payloads are never trusted for role, user ID, or ownership. Appointment
  status changes follow a validated transition table; slot reservations are
  released on cancel/reject. Sensitive admin actions write to `auditLogs`;
  booking/verification/password events create in-app `notifications`.
- Collections: `user`, `session`, `account`, `verification`, `doctors`,
  `clinics`, `clinicDoctors`, `patients`, `appointments`, `appointmentSlots`,
  `availability`, `prescriptions`, `medicalRecords`, `favorites`,
  `departments`, `reviews`, `notifications`, `auditLogs`, `transactions`
  (created lazily; indexes ensured by `src/lib/dashboard-setup.js`).

## Payments

Online payments are **not yet enabled**. Earnings/transactions screens show
real consultation counts with a clear "payments not enabled" notice and never
display fabricated revenue. SSLCommerz integration for the Bangladesh market is
planned as the final phase after all dashboards are complete.

## Deployment

Optimized for Vercel (`npm run build`). Set the same environment variables in
the Vercel project settings.
