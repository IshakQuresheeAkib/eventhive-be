import { pool } from "../../config/db";
import { jwtHelper } from "../../utils/jwtHelper";
import { passwordHelper } from "../../utils/passwordHelper";
import type { User } from "./auth.interface";

const signUp = async (payload: User) => {
  const { name, email, password, role } = payload;

  const isUserExist = await pool.query(`
    SELECT * FROM users WHERE email=$1
    `, [email])

  if (isUserExist.rowCount) {
    throw new Error("Email already registered")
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
  const result = await pool.query(
    `
    SELECT * FROM users WHERE email=$1    
        `,
    [userEmail],
  );

  if (!result.rowCount) {
    throw new Error("Invalid credentials!");
  }

  const { id, name, email, password, role } = result.rows[0];

  const matchPassword = await passwordHelper.comparePassword(
    userPassword,
    password
  );

  if (!matchPassword) {
    throw new Error("Invalid credentials!");
  }

  const user = {
    id,
    name,
    email,
    role
  };

  const token = jwtHelper.generateToken(user);

  return { token, user };
};

export const authService = {
  signUp,
  login,
};
