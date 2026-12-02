import { pool } from "../../config/db";
import { AppError } from "../../utils/AppError";
import type { Booking } from "./booking.interface";

const createBooking = async (payload: Booking, attendeeId: number) => {
  const { event_id, tickets_booked } = payload;

  const event = await pool.query(
    `
    SELECT id, organizer_id, date, available_seats, price from events WHERE id=$1 FOR UPDATE
    `,
    [event_id],
  );

  if (!event.rowCount) throw new AppError(404, "Event not found");

  const { organizer_id, date, price, available_seats } = event.rows[0];

  if (organizer_id === attendeeId)
    throw new AppError(403, "Organizers cannot book their own events");

  if (new Date(date).getTime() <= Date.now()) {
    throw new AppError(400, "Cannot book tickets for a past event");
  }

  if (available_seats < tickets_booked) {
    throw new AppError(400, "Insufficient available seats for this event");
  }

  const totalPrice = (Number(price) * tickets_booked).toFixed(2);

  await pool.query(
    `
    UPDATE event SET available_seats = available_seats - $1, updated_at=NOW() WHERE id=$2 
    `,
    [available_seats, event_id],
  );

  const bookingResult = await pool.query(
    ` INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price, status)
      VALUES ($1, $2, $3, $4, 'confirmed')
      RETURNING *`,
    [event_id, attendeeId, tickets_booked, totalPrice],
  );

  return bookingResult.rows[0]
};

export const bookingServices = {
  createBooking,
};
