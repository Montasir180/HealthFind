# HealthFind

**Find the Right Doctor. Get the Right Care.**

HealthFind is a multi-role healthcare platform built with Next.js (App Router),
JavaScript, Tailwind CSS, MongoDB (native driver), and Better Auth.

## Roles & Dashboards

| Role | Dashboard | Highlights |
| --- | --- | --- |
| Patient | `/dashboard/patient` | Appointments (search/filter/cancel), medical history, prescriptions, favorite doctors, profile, settings |
| Doctor (operator) | `/dashboard/operator` | Appointment requests (accept/reject/finish), patient queue, weekly availability, prescriptions, earnings activity counts, analytics |
| Clinic (operator) | `/dashboard/operator` | Associated doctors, clinic appointments, patients, departments, analytics |
| Admin | `/dashboard/admin` | Users, doctor/clinic verification, appointments, departments, reviews moderation, payment status, analytics, settings + audit trail |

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
GEMINI_API_KEY=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
```

`GEMINI_API_KEY` is used only by the server-side AI Assistant API route. Do not
prefix it with `NEXT_PUBLIC_` or expose it in client-side code.

`GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are read only by
`src/lib/auth.js` for Better Auth's Google provider. They must stay server-side
(never `NEXT_PUBLIC_`). In the Google Cloud console, add these authorized
redirect URIs to the OAuth client: `http://localhost:3000/api/auth/callback/google`
and `https://your-domain.com/api/auth/callback/google`.

Open [http://localhost:3000](http://localhost:3000).
For local development, install the Stripe CLI, run `npm run dev`, then run
`npm run stripe:listen` in another terminal. Copy the signing secret printed by
the CLI into `STRIPE_WEBHOOK_SECRET` in `.env.local` and restart the app.
Stripe cannot deliver webhooks directly to a localhost URL.

For production, configure the public `/api/payments/webhook` URL in Stripe and
subscribe to `checkout.session.completed`,
`checkout.session.async_payment_succeeded`,
`checkout.session.async_payment_failed`, `checkout.session.expired`,
and `charge.refunded`.
Use that endpoint's signing secret as `STRIPE_WEBHOOK_SECRET`.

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
  payloads are never trusted for role, user ID, ownership, or payment status.
  Appointment and payment states are stored separately. Appointment status
  changes follow a validated transition table; slot reservations are released
  on cancel/reject. Sensitive admin actions write to `auditLogs`;
  booking/verification/password events create in-app `notifications`.
- Collections: `user`, `session`, `account`, `verification`, `doctors`,
  `clinics`, `clinicDoctors`, `patients`, `appointments`, `appointmentSlots`,
  `availability`, `prescriptions`, `medicalRecords`, `favorites`,
  `departments`, `reviews`, `notifications`, `auditLogs`, `transactions`
  (created lazily; indexes ensured by `src/lib/dashboard-setup.js`).

## Payments

Patients can pay confirmed appointments through Stripe Checkout. The
`STRIPE_WEBHOOK_SECRET`-verified webhook records payment state in the
appointment document; success redirects do not mark payments as paid. Fees
come from the persisted appointment, are charged in BDT, and no commission or
payout amounts are calculated.

## Deployment

Optimized for Vercel (`npm run build`). Set the same environment variables in
the Vercel project settings.
