import dotenv from "dotenv";
import path from "path"

dotenv.config({
  path: path.resolve(process.cwd(), '.env')
  
})

const config = {
  port: Number(process.env.PORT),
  database_url_pooled: process.env.DATABASE_URL_POOLED,
};

export default config;