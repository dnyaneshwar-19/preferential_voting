import express from "express";
import {
  calculateResult,
  createElection,
  deleteElection,
  getElectionById,
  getPublicElection,
  listElections,
  startElection,
  stopElection,
} from "../controllers/electionController.js";
import { requireAdmin } from "../middleware/auth.js";

const router = express.Router();

router.get("/run/:electionId", requireAdmin, calculateResult);
router.post("/:electionId/calculate", requireAdmin, calculateResult);

router.post("/", requireAdmin, createElection);
router.get("/", requireAdmin, listElections);
router.get("/:electionId/public", getPublicElection);
router.patch("/:electionId/start", requireAdmin, startElection);
router.patch("/:electionId/stop", requireAdmin, stopElection);
router.delete("/:electionId", requireAdmin, deleteElection);
router.get("/:electionId", requireAdmin, getElectionById);

export default router;
