import type { PoolClient } from "pg";
import { pool } from "../../config/db";
import { AppError } from "../../utils/AppError";
import type { Booking, BookingRecord, BookingStatus, UserBookingItem } from "./booking.interface";

const PG_INT_MAX = 2_147_483_647;

const isPositiveInt32 = (value: unknown): value is number =>
  typeof value === "number" &&
  Number.isInteger(value) &&
  value > 0 &&
  value <= PG_INT_MAX;

const parseBookingId = (rawId: string): number => {
  const parsed = /^[1-9]\d*$/.test(rawId) ? Number(rawId) : NaN;
  if (!isPositiveInt32(parsed)) {
    throw new AppError(400, "Invalid booking ID");
  }
  return parsed;
};

const hasEventStarted = (eventDate: Date): boolean =>
  new Date(eventDate).getTime() <= Date.now();

/** Runs a unit of work in a PostgreSQL transaction, rolling back on error. */
const withTransaction = async <T>(
  fn: (client: PoolClient) => Promise<T>,
): Promise<T> => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await fn(client);
    await client.query("COMMIT");
    return result;
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    throw err;
  } finally {
    client.release();
  }
};

/** Validates input, checks seat inventory under a row lock, and creates a confirmed booking. */
const createBooking = async (
  payload: Booking,
  attendeeId: number,
): Promise<BookingRecord> => {
  const { event_id, tickets_booked } = payload ?? {};
  if (!isPositiveInt32(event_id) || !isPositiveInt32(tickets_booked)) {
    throw new AppError(400, "Valid event_id and tickets_booked are required");
  }

  return withTransaction(async (client) => {
    const eventResult = await client.query<{
      id: number;
      organizer_id: number;
      date: Date;
      available_seats: number;
      price: string;
    }>(
      `SELECT id, organizer_id, date, available_seats, price
       FROM events
       WHERE id = $1
       FOR UPDATE`,
      [event_id],
    );

    const event = eventResult.rows[0];
    if (!event) {
      throw new AppError(404, "Event not found");
    }

    if (event.organizer_id === attendeeId) {
      throw new AppError(403, "Organizers cannot book their own events");
    }

    if (hasEventStarted(event.date)) {
      throw new AppError(400, "Cannot book tickets for a past event");
    }

    if (event.available_seats < tickets_booked) {
      throw new AppError(400, "Insufficient available seats for this event");
    }

    const totalPrice = (
      (Math.round(Number(event.price) * 100) * tickets_booked) /
      100
    ).toFixed(2);

    await client.query(
      `UPDATE events
       SET available_seats = available_seats - $1, updated_at = NOW()
       WHERE id = $2`,
      [tickets_booked, event_id],
    );

    const bookingResult = await client.query<BookingRecord>(
      `INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price, status)
       VALUES ($1, $2, $3, $4, 'confirmed')
       RETURNING *`,
      [event_id, attendeeId, tickets_booked, totalPrice],
    );

    const booking = bookingResult.rows[0];
    if (!booking) {
      throw new AppError(500, "Failed to create booking");
    }
    return booking;
  });
};

type UserBookingRow = {
  id: number;
  tickets_booked: number;
  total_price: string;
  status: BookingStatus;
  created_at: Date;
  event_id: number;
  event_title: string;
  event_date: Date;
  event_location: string;
};

/** Retrieves all bookings for the given user with nested event details, newest first. */
const getUserBookings = async (
  attendeeId: number,
): Promise<UserBookingItem[]> => {
  const result = await pool.query<UserBookingRow>(
    `SELECT
       b.id,
       b.tickets_booked,
       b.total_price,
       b.status,
       b.created_at,
       e.id AS event_id,
       e.title AS event_title,
       e.date AS event_date,
       e.location AS event_location
     FROM bookings b
     INNER JOIN events e ON b.event_id = e.id
     WHERE b.attendee_id = $1
     ORDER BY b.created_at DESC, b.id DESC`,
    [attendeeId],
  );

  return result.rows.map((row) => ({
    id: row.id,
    event: {
      id: row.event_id,
      title: row.event_title,
      date: row.event_date,
      location: row.event_location,
    },
    tickets_booked: row.tickets_booked,
    total_price: row.total_price,
    status: row.status,
    created_at: row.created_at,
  }));
};

type CancelBookingLookupRow = {
  id: number;
  event_id: number;
  attendee_id: number;
  tickets_booked: number;
  status: BookingStatus;
  event_date: Date;
};

/** Cancels a confirmed future booking owned by the caller and restores event seats atomically. */
const cancelBooking = async (
  rawBookingId: string,
  userId: number,
): Promise<BookingRecord> => {
  const bookingId = parseBookingId(rawBookingId);

  return withTransaction(async (client) => {
    const bookingResult = await client.query<CancelBookingLookupRow>(
      `SELECT
         b.id,
         b.event_id,
         b.attendee_id,
         b.tickets_booked,
         b.status,
         e.date AS event_date
       FROM bookings b
       INNER JOIN events e ON b.event_id = e.id
       WHERE b.id = $1
       FOR UPDATE`,
      [bookingId],
    );

    const booking = bookingResult.rows[0];
    if (!booking) {
      throw new AppError(404, "Booking not found");
    }

    if (booking.attendee_id !== userId) {
      throw new AppError(403, "You are not authorized to cancel this booking");
    }

    if (booking.status === "cancelled") {
      throw new AppError(409, "Booking is already cancelled");
    }

    if (hasEventStarted(booking.event_date)) {
      throw new AppError(400, "Cannot cancel a booking after the event has started");
    }

    const updatedBookingResult = await client.query<BookingRecord>(
      `UPDATE bookings
       SET status = 'cancelled', updated_at = NOW()
       WHERE id = $1
       RETURNING id, event_id, attendee_id, tickets_booked, total_price, status, created_at, updated_at`,
      [bookingId],
    );

    await client.query(
      `UPDATE events
       SET available_seats = available_seats + $1, updated_at = NOW()
       WHERE id = $2`,
      [booking.tickets_booked, booking.event_id],
    );

    const updatedBooking = updatedBookingResult.rows[0];
    if (!updatedBooking) {
      throw new AppError(500, "Failed to cancel booking");
    }
    return updatedBooking;
  });
};

export const bookingServices = {
  createBooking,
  getUserBookings,
  cancelBooking,
};
