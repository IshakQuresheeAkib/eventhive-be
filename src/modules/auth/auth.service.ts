import { pool } from "../../config/db";
import { AppError } from "../../utils/AppError";
import { jwtHelper } from "../../utils/jwtHelper";
import { passwordHelper } from "../../utils/passwordHelper";
import type { User } from "./auth.interface";

const signUp = async (payload: User) => {
  const { name, email, password, role } = payload ?? {};

  if (role !== undefined && role !== "attendee" && role !== "organizer") {
    throw new AppError(400, "Role must be attendee or organizer");
  }

  const isUserExist = await pool.query(`
    SELECT * FROM users WHERE email=$1
    `, [email])

  if (isUserExist.rowCount) {
    throw new AppError(409, "Email already registered");
  }

  const hashPassword = await passwordHelper.hashPassword(password);

  const result = await pool.query(
    `
    INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, COALESCE($4, 'attendee'))
    RETURNING *
    `,
    [name, email, hashPassword, role],
  );

  delete result.rows[0].password;
  return result.rows[0];
};

const login = async (userEmail: string, userPassword: string) => {
  if (!userEmail || !userPassword) {
    throw new AppError(400, "Email and password are required");
  }

  const result = await pool.query(
    `
    SELECT * FROM users WHERE email=$1    
        `,
    [userEmail],
  );

  if (!result.rowCount) {
    throw new AppError(401, "Invalid credentials!");
  }

  const { id, name, email, password, role } = result.rows[0];

  const matchPassword = await passwordHelper.comparePassword(
    userPassword,
    password
  );

  if (!matchPassword) {
    throw new AppError(401, "Invalid credentials!");
  }

  const token = jwtHelper.generateToken({id, role});

  const user = {id,name,email,role}

  return { token, user };
};

export const authService = {
  signUp,
  login,
};
