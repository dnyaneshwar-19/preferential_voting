import express from "express";
import { getResult } from "../controllers/resultController.js";

const router = express.Router();

router.get("/election/:id/result", getResult);

export default router;
