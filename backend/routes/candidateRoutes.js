import express from "express";
import {
  addCandidate,
  deleteCandidate,
  getCandidates,
} from "../controllers/candidateController.js";
import { requireAdmin } from "../middleware/auth.js";
import { uploadCandidateAssets } from "../middleware/upload.js";

const router = express.Router();

router.post(
  "/:electionId/candidates",
  requireAdmin,
  uploadCandidateAssets,
  addCandidate,
);
router.get("/:electionId/candidates", getCandidates);
router.delete(
  "/:electionId/candidates/:candidateId",
  requireAdmin,
  deleteCandidate,
);

export default router;
