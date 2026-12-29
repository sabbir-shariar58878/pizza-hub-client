# PizzaHub — Pizza Ordering & Delivery Platform

PizzaHub is a full-stack pizza ordering and delivery platform with two independent repositories:

- **`pizza-hub-client/`** (this repo) — Next.js App Router frontend with a warm red/orange/cream theme, dark/light mode, Framer Motion animations, Recharts dashboards, and Sonner toasts.
- **`pizza-server/`** — Express + official MongoDB driver API (no Mongoose), JWT auth, Stripe vendor subscriptions, and Vercel serverless support.

## Live Links

- **Client (Live Site):** [https://pizza-hub-client-topaz.vercel.app](https://pizza-hub-client-topaz.vercel.app)
- **Server (Live API):** [https://pizza-server-five.vercel.app](https://pizza-server-five.vercel.app)

## Features

### Public
- Animated landing page with hero banner, CTA **Explore Pizza Menu**, featured menu items from the database, all 6 pizza categories, "Why Choose PizzaHub?", and "How PizzaHub Works".
- Browse Menu with live search by name/description/location, category filter, location filter, and price sorting (ascending/descending), loading skeletons, and empty states.
- Premium vendor badge/priority on featured menu items.
- Menu detail page with image gallery, vendor info, and an order form (Delivery Date, Delivery Address, Additional Message). Orders do **not** use Stripe payment.
- Responsive navbar with role-aware links, profile dropdown, X (not Twitter bird) social icon, dark/light toggle, and footer.
- Clean 404 page, loading states, and error boundary.

### Auth
- Email/password sign up with role selector offering only **Vendor** and **Pizza Lover (Customer)** — admin is never selectable.
- Password validation (6+ chars, 1 uppercase, 1 lowercase) with clear toast messages.
- Sign in, Google sign-in button (Google Identity Services when configured), logout, and reload-safe session restore via `/api/auth/me`.
- Profile Settings with ImgBB avatar upload.

### Customer Dashboard (`/dashboard/customer`)
- Overview stats + Recharts charts.
- My Orders with status timeline (Placed → Pending → Accepted / Rejected / Cancelled) and Cancel pending button.
- Profile Settings.

### Vendor Dashboard (`/dashboard/vendor`)
- Overview stats + charts.
- My Menu Items CRUD with approval status badges and Free plan (3 active items) awareness.
- Add/Edit Menu Item with ImgBB file upload through the server route `/api/upload-imgbb`.
- Customer Orders with Accept/Reject for pending orders.
- Subscription comparison table (Free vs Premium) with **Upgrade to Premium** Stripe Checkout.
- Profile Settings.

### Admin Dashboard (`/dashboard/admin`)
- Overview stats + Recharts charts (orders by month, revenue, status breakdown).
- Manage Users (search/filter by role, read-only).
- Manage Menu Items (search/filter, approve/reject/inactive/delete).
- Transactions (read-only).

### Role Protection
- Vendor visiting `/menu/[id]` for another vendor's item (via URL or list) is blocked with the toast: `Vendors cannot view details or order another vendor's pizza.` and sent back to `/menu`.
- Logged-out users clicking **View Details** are redirected to `/sign-in`.
- Dashboard layout waits for auth restoration before guarding routes and strictly redirects cross-role URLs to the user's own dashboard.
- Vendors and admins cannot place customer orders.

## Tech Stack

- **Framework:** Next.js 16.5.3 (App Router, Turbopack, React Compiler, Cache Components), React 19.3.1, pure JavaScript (`.js`/`.jsx`)
- **Styling:** Tailwind CSS v4 via `@tailwindcss/turbopack`
- **UI/UX:** ShadCN-style components, Framer Motion, `lucide-react`, `sonner` (no browser `alert()`)
- **Charts:** Recharts
- **Uploads:** Next.js route handler `/api/upload-imgbb` → ImgBB API

## Environment Variables

Create `.env.local` (never commit it):

| Variable | Description |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Backend API URL (local: `http://localhost:5000`) |
| `NEXT_PUBLIC_APP_URL` | Frontend URL (local: `http://localhost:3000`) |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key |
| `IMGBB_API_KEY` | ImgBB API key used server-side by `/api/upload-imgbb` |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Optional — enables the Google Sign-In button |

See `.env.example` for placeholders. The backend needs `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`, `STRIPE_SECRET_KEY`, `STRIPE_PREMIUM_PRICE_ID`, `STRIPE_WEBHOOK_SECRET`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET` (documented in `pizza-server/README.md`).

## Getting Started

```bash
npm install
npm run dev
