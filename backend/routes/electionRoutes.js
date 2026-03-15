import express from "express";
import { calculateResult } from "../controllers/electionController.js";

const router = express.Router();

router.get("/run/:electionId", calculateResult);

export default router;
