import mongoose from "mongoose";
import Candidate from "../models/Candidate.js";
import { findElectionOrFail } from "../utils/electionHelpers.js";

export const addCandidate = async (req, res) => {
  try {
    const election = await findElectionOrFail(req.params.electionId, res);
    if (!election) return;

    if (election.status !== "CREATED") {
      return res.status(400).json({
        error: "Candidates can only be added while election status is CREATED",
      });
    }

    const name = String(req.body.name || "").trim();
    const party = String(req.body.party || "").trim();

    if (!name) {
      return res.status(400).json({ error: "Candidate name is required" });
    }

    const existing = await Candidate.findOne({
      electionId: election._id,
      name,
    });
    if (existing) {
      return res.status(409).json({
        error: `Candidate "${name}" already exists in this election`,
      });
    }

    const photoFile = req.files?.photo?.[0];
    const logoFile = req.files?.logo?.[0];

    const photo = photoFile
      ? `/storage/${photoFile.filename}`
      : String(req.body.photo || "");
    const logo = logoFile
      ? `/storage/${logoFile.filename}`
      : String(req.body.logo || "");

    const candidate = await Candidate.create({
      electionId: election._id,
      name,
      party,
      photo,
      logo,
    });

    res.status(201).json(candidate);
  } catch (err) {
    console.error("addCandidate error:", err);
    res.status(500).json({ error: err.message });
  }
};

export const getCandidates = async (req, res) => {
  try {
    const election = await findElectionOrFail(req.params.electionId, res);
    if (!election) return;

    const candidates = await Candidate.find({ electionId: election._id })
      .sort({ createdAt: 1 })
      .lean();

    res.json(candidates);
  } catch (err) {
    console.error("getCandidates error:", err);
    res.status(500).json({ error: err.message });
  }
};

export const deleteCandidate = async (req, res) => {
  try {
    const election = await findElectionOrFail(req.params.electionId, res);
    if (!election) return;

    if (election.status !== "CREATED") {
      return res.status(400).json({
        error: "Candidates can only be removed while election status is CREATED",
      });
    }

    const { candidateId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(candidateId)) {
      return res.status(400).json({ error: "Invalid candidate ID format" });
    }

    const deleted = await Candidate.findOneAndDelete({
      _id: candidateId,
      electionId: election._id,
    });

    if (!deleted) {
      return res.status(404).json({ error: "Candidate not found" });
    }

    res.json({ deleted: true, candidateId });
  } catch (err) {
    console.error("deleteCandidate error:", err);
    res.status(500).json({ error: err.message });
  }
};
