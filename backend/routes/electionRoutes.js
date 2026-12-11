import express from "express";
import {
  calculateResult,
  createElection,
  getElectionById,
  getPublicElection,
  listElections,
  startElection,
  stopElection,
} from "../controllers/electionController.js";
import { requireAdmin } from "../middleware/auth.js";

const router = express.Router();

router.get("/run/:electionId", calculateResult);
router.post("/:electionId/calculate", requireAdmin, calculateResult);

router.post("/", requireAdmin, createElection);
router.get("/", listElections);
router.get("/:electionId/public", getPublicElection);
router.patch("/:electionId/start", requireAdmin, startElection);
router.patch("/:electionId/stop", requireAdmin, stopElection);
router.get("/:electionId", getElectionById);

export default router;
