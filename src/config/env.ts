import dotenv from "dotenv";
import path from "path"

dotenv.config({
  path: path.resolve(process.cwd(), '.env')
  
})

const config = {
  port: Number(process.env.PORT) || 5000,
  database_url: process.env.DATABASE_URL,
  jwt_secret: process.env.JWT_SECRET,
  jwt_expires_in: process.env.JWT_EXPIRES_IN || "7d",
  cors_origin: process.env.CORS_ORIGIN,
};

export default config;