import { Router } from "express";
import { createBookingLink } from "../controllers/bookingLinkController.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = Router();

router.post("/", requireAuth, createBookingLink);

export default router;
