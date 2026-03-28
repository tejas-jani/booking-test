import { Router } from "express";
import { bookSlot, getBookingLinkPublic } from "../controllers/publicController.js";

const router = Router();

router.get("/booking-links/:slug", getBookingLinkPublic);
router.post("/booking-links/:slug/book", bookSlot);

export default router;
