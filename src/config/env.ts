import dotenv from "dotenv";
import path from "path"

dotenv.config({
  path: path.resolve(process.cwd(), '.env')
  
})

const config = {
  port: Number(process.env.PORT) || 5000,
  database_url_pooled: process.env.DATABASE_URL_POOLED,
  jwt_secret: process.env.JWT_SECRET,
  jwt_expires_in: process.env.JWT_EXPIRES_IN,
  cors_origin: process.env.CORS_ORIGIN,
};

export default config;