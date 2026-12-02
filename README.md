# EventHive API

## Overview

EventHive is a REST API on Express 5 and PostgreSQL that uses parameterized SQL queries in TypeScript to manage event listings and bookings for users. Seat locks prevent overselling. Accounts hold an attendee or organizer role inside signed JSON Web Tokens. Booking actions run inside transactions.

## Links

| Item | Link |
| :--- | :--- |
| Live deployment URL | `[ADD LIVE DEPLOYMENT URL]` |
| Interview video link | `[ADD INTERVIEW VIDEO LINK]` |
| GitHub repository | https://github.com/IshakQuresheeAkib/eventhive-be |

Replace the placeholder links before submission.

## Setup

Run these commands in order to install project packages and start the development server.

```bash
git clone https://github.com/IshakQuresheeAkib/eventhive-be.git
cd eventhive-be
npm install
cp .env.example .env
npm run dev
```

Run `npm run build` before `npm start`. When the server boots, `initDb` in `src/config/db.ts` creates the `users`, `events`, and `bookings` tables in PostgreSQL if those tables are missing.

## Environment variables

Four variables configure the server process.

```env
PORT=5000
DATABASE_URL_POOLED=postgresql://user:password@host:5432/eventhive?sslmode=require
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=1d
```

Copy `.env.example` to `.env` (`jwtHelper.ts` currently signs tokens with a fixed `1d` lifetime).

## Authentication and responses

All protected API endpoints inspect the `Authorization` header on each request and accept both `Bearer <JWT_TOKEN>` and raw `<JWT_TOKEN>` header values. Missing tokens return HTTP `401`. Controllers return `{ success: true, message, data }` and errors return `{ success: false, message }`.

## API endpoints

| Method | Endpoint | Access | Input | Success | Errors |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/` | Public | None | `200` `{ message }` | `500` |
| `POST` | `/api/v1/auth/signup` | Public | `name`, `email`, `password`, `role?` | `201` user without `password` | `400`, `409` |
| `POST` | `/api/v1/auth/login` | Public | `email`, `password` | `200` `{ token, user }` | `400`, `401` |
| `POST` | `/api/v1/events` | Organizer | `title`, `description`, `category`, `date`, `location`, `total_seats`, `available_seats`, `price` | `201` created event | `400`, `401`, `403` |
| `GET` | `/api/v1/events` | Public | Optional `?search=` | `200` event list | `500` |
| `GET` | `/api/v1/events/:id` | Public | Path `id` | `200` event with `organizer` | `400`, `404` |
| `PATCH` | `/api/v1/events/:id` | Event owner | Path `id`, any event field | `200` updated event | `400`, `401`, `403`, `404` |
| `DELETE` | `/api/v1/events/:id` | Event owner | Path `id` | `200` deleted event | `400`, `401`, `403`, `404` |
| `POST` | `/api/v1/bookings` | Authenticated | `event_id`, `tickets_booked` | `201` confirmed booking | `400`, `401`, `403`, `404` |
| `GET` | `/api/v1/bookings` | Authenticated | None | `200` caller bookings | `401` |
| `PATCH` | `/api/v1/bookings/:id/cancel` | Booking owner | Path `id` | `200` cancelled booking | `400`, `401`, `403`, `404`, `409` |

## Request payloads

Send JSON payloads using these exact field names.

```jsonc
// POST /api/v1/auth/signup (role defaults to "attendee")
{ "name": "Sarah Connor", "email": "sarah@eventhive.com", "password": "securePassword123", "role": "organizer" }

// POST /api/v1/auth/login
{ "email": "sarah@eventhive.com", "password": "securePassword123" }

// POST /api/v1/events
{ "title": "TypeScript Architecture", "description": "Modular TS patterns.", "category": "tech", "date": "2026-12-10T10:00:00.000Z", "location": "Dhaka Tech Hub", "total_seats": 50, "available_seats": 50, "price": 1500.00 }

// PATCH /api/v1/events/:id (at least one updatable field)
{ "title": "TypeScript Masterclass", "total_seats": 60 }

// POST /api/v1/bookings
{ "event_id": 1, "tickets_booked": 2 }
```

## Endpoint rules

Creating an event reads `organizer_id` from `req.user.id`. When `total_seats` changes in an update, the server sets `available_seats` to `total_seats` minus confirmed tickets sold and returns `400` if negative. Confirmed bookings block event deletion. Booking creation locks the event row inside one transaction, blocks event owners and past dates, verifies available seats, and computes `total_price`. Cancelling a future booking restores seats inside one transaction.
