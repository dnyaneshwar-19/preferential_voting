import express from "express";
import {
  getDemoBallots,
  getRealBallots,
  getVoters,
  submitBallot,
  uploadDemoBallots,
  uploadVoters,
  verifyVoter,
} from "../controllers/ballotController.js";
import { requireAdmin } from "../middleware/auth.js";

const router = express.Router();

// Admin: REAL mode voter registry
router.post("/:electionId/voters", requireAdmin, uploadVoters);
router.get("/:electionId/voters", requireAdmin, getVoters);

// Admin: DEMO mode manually provided ballots (demoballots collection)
router.post("/:electionId/demo-ballots", requireAdmin, uploadDemoBallots);
router.get("/:electionId/demo-ballots", requireAdmin, getDemoBallots);

// Voter: REAL mode verification & atomic vote submission (ballots collection)
router.post("/:electionId/verify-voter", verifyVoter);
router.post("/:electionId/vote", submitBallot);
router.get("/:electionId/ballots", requireAdmin, getRealBallots);

export default router;
