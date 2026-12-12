import express from "express";
import {
  approveAllVoters,
  approveVoter,
  getDemoBallots,
  getRealBallots,
  getVoters,
  registerVoter,
  rejectVoter,
  submitBallot,
  uploadDemoBallots,
  uploadVoters,
  verifyVoter,
} from "../controllers/ballotController.js";
import { requireAdmin } from "../middleware/auth.js";
import { uploadVoterPhoto } from "../middleware/upload.js";

const router = express.Router();

// Public: Voter self-registration (auto-generates voterId)
router.post("/:electionId/register", uploadVoterPhoto, registerVoter);

// Admin: REAL mode voter registry & manual approval
router.post("/:electionId/voters", requireAdmin, uploadVoters);
router.get("/:electionId/voters", requireAdmin, getVoters);
router.patch("/:electionId/voters/approve-all", requireAdmin, approveAllVoters);
router.patch("/:electionId/voters/:voterId/approve", requireAdmin, approveVoter);
router.patch("/:electionId/voters/:voterId/reject", requireAdmin, rejectVoter);

// Admin: DEMO mode manually provided ballots (demoballots collection)
router.post("/:electionId/demo-ballots", requireAdmin, uploadDemoBallots);
router.get("/:electionId/demo-ballots", requireAdmin, getDemoBallots);

// Voter: REAL mode verification & atomic vote submission (ballots collection)
router.post("/:electionId/verify-voter", verifyVoter);
router.post("/:electionId/vote", submitBallot);
router.get("/:electionId/ballots", requireAdmin, getRealBallots);

export default router;
