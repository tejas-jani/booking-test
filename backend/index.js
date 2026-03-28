import "dotenv/config";
import express from "express";
import cors from "cors";
import { CORS_ORIGIN, PORT } from "./env.js";
import authRoutes from "./src/routes/authRoutes.js";
import bookingLinkRoutes from "./src/routes/bookingLinkRoutes.js";
import publicRoutes from "./src/routes/publicRoutes.js";

const app = express();

app.use(
  cors({
    origin: CORS_ORIGIN,
    credentials: true,
  })
);
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/booking-links", bookingLinkRoutes);
app.use("/api/public", publicRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: err.message || "Something went wrong" });
});

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
