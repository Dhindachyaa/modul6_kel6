// backend/src/routes/thresholdsRoutes.js
import express from "express";
import { ThresholdsController } from "../controllers/thresholdsController.js";
import { protect } from "../middleware/authMiddleware.js"; // <-- Import middleware

const router = express.Router();

router.get("/", ThresholdsController.list);
// Rute POST kini diproteksi
router.post("/", protect, ThresholdsController.create); // <-- MODIFIKASI: Tambahkan protect
router.get("/latest", ThresholdsController.latest);

export default router;