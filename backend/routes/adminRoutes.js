import express from "express";
import { adminLogin, getAdminMe } from "../controllers/adminController.js";
import { requireAdmin } from "../middleware/auth.js";

const router = express.Router();

router.post("/login", adminLogin);
router.get("/me", requireAdmin, getAdminMe);

export default router;
