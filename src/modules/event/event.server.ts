import { pool } from "../../config/db";
import { jwtHelper } from "../../utils/jwtHelper";
import { passwordHelper } from "../../utils/passwordHelper";
import type { Event } from "./event.interface";

const createEvent = async (payload: Event) => { 

  const { title, description, category, date, location, total_seats, price } =
    payload;

  const result = await pool.query(
    `
    INSERT INTO events (title, description, category, date, location, total_seats, price) VALUES ($1, $2, $3, $4, $5, $6, $7))
    RETURNING *
    `,
    [title, description, category, date, location, total_seats, price],
  );
}

export const eventServices = {
  createEvent
}