# 🏥 HealthFind
### Find the Right Doctor. Get the Right Care.

HealthFind is a full-stack healthcare platform designed to simplify doctor discovery and appointment booking. Patients can find specialists, book consultations, manage appointments, and access AI-powered health guidance.

🌐 **Live Website:** https://health-find-rouge.vercel.app/

---

## ✨ Key Features

- **Authentication:** Email/password and Google OAuth using Better Auth.
- **Role-Based Access:** Separate dashboards for Patients, Doctors/Operators, and Admins.
- **Doctor Discovery:** Search and filter specialists by department and other criteria.
- **Appointment Booking:** Book consultations and manage appointment statuses.
- **Doctor Dashboard:** Manage schedules, slots, and patient appointments.
- **Admin Dashboard:** Manage users and doctor verification.
- **AI Health Assistant:** Gemini-powered healthcare guidance and specialist recommendations.
- **Online Payments:** Stripe Checkout integration with webhook verification.
- **Medical History:** Access medical records and prescriptions.
- **Profile Management:** Manage personal information and profile images.

---

## 🛠️ Technology Stack

| Category | Technology |
|---|---|
| Frontend | Next.js (App Router) |
| Language | JavaScript |
| Styling | Tailwind CSS, DaisyUI |
| Database | MongoDB |
| Authentication | Better Auth |
| AI Integration | Google Gemini API |
| Payment Gateway | Stripe |
| Notifications | Sonner |
| Icons | Lucide React |
| Image Hosting | ImgBB |
| Deployment | Vercel |

---

## 🚀 Getting Started

### Prerequisites

- Node.js
- npm
- MongoDB database
- Google Gemini API Key
- Stripe API Keys
- ImgBB API Key
- Google OAuth Credentials

### Installation

1. Clone the repository:

```bash
git clone <your-repository-url>
```

2. Navigate to the project:

```bash
cd healthfind
```

3. Install dependencies:

```bash
npm install
```

4. Create a `.env.local` file in the root directory.

### Environment Variables

```env
MONGODB_URI=your_mongodb_connection_string
MONGODB_DB=healthfind

BETTER_AUTH_SECRET=your_better_auth_secret
BETTER_AUTH_URL=http://localhost:3000

NEXT_PUBLIC_APP_URL=http://localhost:3000

IMGBB_API_KEY=your_imgbb_api_key

NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret

GEMINI_API_KEY=your_gemini_api_key

GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
```

**Important:** Never upload `.env.local` or expose your API keys on GitHub.

### Run Locally

Start the development server:

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

---

## 🔥 Challenging Parts & Technical Implementations

### 1. Role-Based Authentication & Authorization

Implemented role-based access for Patients, Doctors/Operators, and Admins using Better Auth.

- Protected dashboard routes.
- Role-based access restrictions.
- Authentication session management.
- Doctor approval status verification.

### 2. Stripe Payment Integration

Integrated Stripe Checkout for appointment payments.

**Important payment flow:**

```text
Patient Books Appointment
          ↓
Appointment Pending
          ↓
Doctor Confirms
          ↓
Patient Makes Payment
          ↓
Stripe Checkout
          ↓
Stripe Webhook Verification
          ↓
MongoDB Payment Status Updated
          ↓
Appointment Shows PAID
```

Payment status is updated only after successful server-side webhook verification.

### 3. AI Health Assistant with Gemini

Integrated Google Gemini API to provide:

- Interactive healthcare conversations.
- Preliminary health guidance.
- Medical department recommendations.
- Relevant specialist suggestions from MongoDB.
- Emergency-related safety responses.

The AI assistant does not provide definitive diagnoses or replace professional medical advice.

**Technical challenge:** Handling API quota limits, malformed AI responses, request failures, and loading states while keeping API credentials secure.

### 4. Dynamic Doctor Search & Filtering

Implemented doctor discovery with dynamic filtering and database queries.

- Department-based filtering.
- Search functionality.
- Consultation-related information.
- MongoDB-backed doctor data.

### 5. Appointment Slot Management

Implemented appointment management with booking validation.

- Doctor availability management.
- Appointment status tracking.
- Prevention of conflicting confirmed bookings.
- Patient and doctor appointment management.

### 6. MongoDB Aggregation & Analytics

Used MongoDB aggregation pipelines for dashboard analytics.

Key operations:

- `$match`
- `$group`
- `$project`

These operations support revenue calculations, appointment statistics, and doctor-related analytics.

---

## 💳 Stripe Webhook Testing

For local payment testing, run Stripe CLI:

```bash
stripe listen --events checkout.session.completed,checkout.session.async_payment_succeeded,checkout.session.expired --forward-to localhost:3000/api/payments/webhook
```

Add the generated webhook signing secret to `.env.local`.

Use Stripe test mode for payment testing.

---

## 🤖 AI Assistant & Free Tier

HealthFind uses the Google Gemini API.

The AI integration currently uses the Google AI Studio Free Tier, which has request and usage limits.

If the daily quota is exhausted, AI responses may temporarily become unavailable until the quota resets.

---

## 🌐 Live Deployment

**Live Website:** https://health-find-rouge.vercel.app/

The application is deployed using Vercel.

Production environment variables and the Stripe production webhook must be configured separately.

---

## 🔐 Security

- Environment variables are used for sensitive credentials.
- API keys remain server-side.
- Protected routes enforce role-based access.
- Stripe webhook signatures are verified server-side.
- Payment status is not trusted from frontend requests.
- AI responses include medical safety disclaimers.

---

## 📌 Project Status

HealthFind is an actively developed full-stack healthcare platform.

Some features depend on external API availability, configured credentials, and third-party service limits.

---

## 📄 License

No license has been specified yet.
