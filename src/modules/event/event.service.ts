import { pool } from "../../config/db";
import { AppError } from "../../utils/AppError";
import type { Event } from "./event.interface";

const assertEventOwner = async (
  id: string,
  organizerId: number,
  action: string,
) => {
  const eventResult = await pool.query(
    `SELECT organizer_id FROM events WHERE id = $1`,
    [id],
  );
  const event = eventResult.rows[0];
  if (!event) {
    throw new AppError(404, "Event not found");
  }
  if (event.organizer_id !== organizerId) {
    throw new AppError(403, `Only the event organizer can ${action} this event`);
  }
};

const createEvent = async (payload: Event, organizer_id: number) => {
  const {
    title,
    description,
    category,
    date,
    location,
    total_seats,
    available_seats,
    price
  } = payload;

  const result = await pool.query(
    `
    INSERT INTO events (title, description, category, date, location, total_seats, available_seats, price, organizer_id) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
    RETURNING *
    `,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      available_seats,
      price,
      organizer_id,
    ],
  );
  return result.rows[0];
};

const getAllEvents = async (search: string) => {
  const sql = `SELECT * FROM events ${search ? "WHERE title ILIKE $1 OR description ILIKE $1" : ""} ORDER BY created_at DESC`;
  const params = search ? [`%${search}%`] : [];
  const result = await pool.query(sql, params);
  return result.rows;
};

const getSingleEvent = async (id: string) => {
  const result = await pool.query(
    ` SELECT e.*, json_build_object('id', u.id, 'name', u.name, 'email', u.email) AS organizer
      FROM events e
      JOIN users u ON e.organizer_id = u.id
      WHERE e.id = $1
    `,
    [id],
  );
  if (!result.rows[0]) throw new AppError(404, "Event not found");
  return result.rows[0];
};

const updateEvent = async (
  payload: Partial<Event>,
  id: string,
  organizerId: number,
) => {
  await assertEventOwner(id, organizerId, "update");

  const {
    title,
    description,
    category,
    date,
    location,
    total_seats,
    price,
  } = payload ?? {};

  if (
    [title, description, category, date, location, total_seats, price].every(
      (field) => field === undefined,
    )
  ) {
    throw new AppError(400, "At least one updatable field is required");
  }

  let available_seats: number | undefined;
  if (total_seats != null) {
    const soldResult = await pool.query(
      `SELECT COALESCE(SUM(tickets_booked), 0) AS sold FROM bookings WHERE event_id = $1 AND status = 'confirmed'`,
      [id],
    );
    available_seats = total_seats - Number(soldResult.rows[0]?.sold ?? 0);
    if (available_seats < 0) {
      throw new AppError(400, "total_seats cannot be less than confirmed tickets sold");
    }
  }

  const result = await pool.query(
    `
    UPDATE events
    SET 
    title = COALESCE( $1, title),
    description = COALESCE($2, description),
    category = COALESCE($3, category),
    date = COALESCE($4, date),
    location = COALESCE($5, location),
    total_seats = COALESCE($6, total_seats),
    available_seats = COALESCE($7, available_seats),
    price = COALESCE($8, price),
    updated_at = NOW()
    WHERE id=$9 RETURNING *
    `,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      available_seats,
      price,
      id
    ],
  );

  return result.rows[0]

};

const deleteEvent = async (id: string, organizerId: number) => {
  await assertEventOwner(id, organizerId, "delete");

  const confirmedBookings = await pool.query(
    `SELECT 1 FROM bookings WHERE event_id = $1 AND status = 'confirmed' LIMIT 1`,
    [id],
  );
  if (confirmedBookings.rowCount) {
    throw new AppError(400, "Cannot delete event with confirmed bookings");
  }

  const result = await pool.query(
    `DELETE FROM events WHERE id = $1 RETURNING *`,
    [id],
  );
  return result.rows[0];
};

export const eventServices = {
  createEvent,
  getAllEvents,
  getSingleEvent,
  updateEvent,
  deleteEvent,
};
