import dotenv from "dotenv";

dotenv.config();

export const PORT =
  process.env.PORT  || 4000;

export const DATABASE_URL =
  process.env.DATABASE_URL ||  "postgresql://postgres:root@localhost:5432/booking_db";

export const JWT_SECRET =
  process.env.JWT_SECRET ||   "asdsadasddsadsadsadtsadsa";

export const JWT_EXPIRES_IN =
  process.env.JWT_EXPIRES_IN   || "7d";

export const CORS_ORIGIN =
  process.env.CORS_ORIGIN  || "http://localhost:5173";
