import Candidate from "../models/Candidate.js";
import Voter from "../models/Voter.js";
import Ballot from "../models/Ballot.js";
import DemoBallot from "../models/DemoBallot.js";
import {
  findElectionOrFail,
  resolvePreferences,
} from "../utils/electionHelpers.js";

/**
 * Parses voterIds from either an array or newline/comma/space-delimited text.
 */
function parseVoterIdList(body) {
  if (Array.isArray(body.voterIds)) {
    return body.voterIds.map((id) => String(id).trim()).filter(Boolean);
  }
  if (typeof body.voterIdsText === "string") {
    return body.voterIdsText
      .split(/[\r\n,\s]+/)
      .map((id) => id.trim())
      .filter(Boolean);
  }
  return [];
}

/**
 * Parses admin-provided demo ballots from either structured array or raw lines.
 */
function parseDemoBallotInputs(body) {
  if (Array.isArray(body.ballots)) {
    return body.ballots.map((entry, idx) => {
      if (Array.isArray(entry)) {
        return { voterId: null, preferences: entry, index: idx };
      }
      return {
        voterId: entry?.voterId ? String(entry.voterId).trim() : null,
        preferences: entry?.preferences,
        index: idx,
      };
    });
  }

  if (typeof body.ballotsText === "string") {
    const lines = body.ballotsText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    return lines.map((line, idx) => ({
      voterId: null,
      preferences: line.split(/[\s,]+/).filter(Boolean),
      index: idx,
    }));
  }

  return null;
}

// ======================================================
// STEP 2A: ADMIN VOTER LIST MANAGEMENT (REAL MODE ONLY)
// ======================================================

export const uploadVoters = async (req, res) => {
  try {
    const election = await findElectionOrFail(req.params.electionId, res);
    if (!election) return;

    if (election.mode !== "REAL") {
      return res.status(400).json({
        error: "Voter ID lists are only used in REAL mode elections",
      });
    }

    if (election.status === "ENDED") {
      return res
        .status(400)
        .json({ error: "Cannot add voters to an ENDED election" });
    }

    const rawIds = parseVoterIdList(req.body);
    const uniqueIds = [...new Set(rawIds)];

    if (uniqueIds.length === 0) {
      return res.status(400).json({
        error: "Provide voterIds (array) or voterIdsText (string)",
      });
    }

    const existingDocs = await Voter.find({ electionId: election._id })
      .select("voterId")
      .lean();
    const existingSet = new Set(existingDocs.map((v) => v.voterId));

    const newIds = uniqueIds.filter((id) => !existingSet.has(id));
    if (existingDocs.length + newIds.length > election.maxVoters) {
      return res.status(400).json({
        error: `Adding ${newIds.length} voters exceeds maxVoters (${election.maxVoters}). Current: ${existingDocs.length}`,
      });
    }

    if (newIds.length > 0) {
      await Voter.insertMany(
        newIds.map((voterId) => ({
          electionId: election._id,
          voterId,
          hasVoted: false,
        })),
      );
    }

    res.status(201).json({
      insertedCount: newIds.length,
      skippedDuplicates: uniqueIds.length - newIds.length,
      totalVoters: existingDocs.length + newIds.length,
    });
  } catch (err) {
    console.error("uploadVoters error:", err);
    res.status(500).json({ error: err.message });
  }
};

export const getVoters = async (req, res) => {
  try {
    const election = await findElectionOrFail(req.params.electionId, res);
    if (!election) return;

    if (election.mode !== "REAL") {
      return res.status(400).json({
        error: "Voter ID lists are only available in REAL mode elections",
      });
    }

    const voters = await Voter.find({ electionId: election._id })
      .sort({ createdAt: 1 })
      .lean();

    const votedCount = voters.filter((v) => v.hasVoted).length;

    res.json({
      totalRegistered: voters.length,
      votedCount,
      maxVoters: election.maxVoters,
      voters,
    });
  } catch (err) {
    console.error("getVoters error:", err);
    res.status(500).json({ error: err.message });
  }
};

// ======================================================
// STEP 2B: ADMIN-PROVIDED DEMO BALLOTS (DEMO MODE ONLY)
// ======================================================

export const uploadDemoBallots = async (req, res) => {
  try {
    const election = await findElectionOrFail(req.params.electionId, res);
    if (!election) return;

    if (election.mode !== "DEMO") {
      return res.status(400).json({
        error: "Demo ballots can only be uploaded for DEMO mode elections",
      });
    }

    if (election.status === "ENDED") {
      return res
        .status(400)
        .json({ error: "Cannot upload demo ballots to an ENDED election" });
    }

    const parsedInputs = parseDemoBallotInputs(req.body);
    if (!parsedInputs || parsedInputs.length === 0) {
      return res.status(400).json({
        error: "Provide ballots (array) or ballotsText (newline-separated rows)",
      });
    }

    const candidates = await Candidate.find({ electionId: election._id }).lean();
    if (candidates.length < 2) {
      return res.status(400).json({
        error: "Add at least 2 candidates before uploading demo ballots",
      });
    }

    const replace = Boolean(req.body.replace);
    const existingCount = replace
      ? 0
      : await DemoBallot.countDocuments({ electionId: election._id });

    if (existingCount + parsedInputs.length > election.maxVoters) {
      return res.status(400).json({
        error: `Total demo ballots (${existingCount + parsedInputs.length}) would exceed maxVoters (${election.maxVoters})`,
      });
    }

    const docs = [];
    const batchVoterIds = new Set();

    for (let i = 0; i < parsedInputs.length; i++) {
      const item = parsedInputs[i];
      let resolvedPrefs;
      try {
        resolvedPrefs = resolvePreferences(item.preferences, candidates);
      } catch (validationErr) {
        return res.status(400).json({
          error: `Ballot #${i + 1}: ${validationErr.message}`,
        });
      }

      if (resolvedPrefs.length !== candidates.length) {
        return res.status(400).json({
          error: `Ballot #${i + 1}: must rank all ${candidates.length} candidates (received ${resolvedPrefs.length})`,
        });
      }

      const voterId = item.voterId || `DEMO-${existingCount + i + 1}`;
      if (batchVoterIds.has(voterId)) {
        return res.status(400).json({
          error: `Duplicate demo voterId "${voterId}" in upload batch`,
        });
      }
      batchVoterIds.add(voterId);

      docs.push({
        electionId: election._id,
        voterId,
        preferences: resolvedPrefs,
      });
    }

    if (replace) {
      await DemoBallot.deleteMany({ electionId: election._id });
    }

    const inserted = await DemoBallot.insertMany(docs);

    res.status(201).json({
      insertedCount: inserted.length,
      totalDemoBallots: existingCount + inserted.length,
      collection: "demoballots",
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        error: "Duplicate demo voterId already exists in this election",
      });
    }
    console.error("uploadDemoBallots error:", err);
    res.status(500).json({ error: err.message });
  }
};

export const getDemoBallots = async (req, res) => {
  try {
    const election = await findElectionOrFail(req.params.electionId, res);
    if (!election) return;

    if (election.mode !== "DEMO") {
      return res.status(400).json({
        error: "Demo ballots are only stored for DEMO mode elections",
      });
    }

    const ballots = await DemoBallot.find({ electionId: election._id })
      .sort({ createdAt: 1 })
      .lean();

    res.json({
      count: ballots.length,
      maxVoters: election.maxVoters,
      collection: "demoballots",
      ballots,
    });
  } catch (err) {
    console.error("getDemoBallots error:", err);
    res.status(500).json({ error: err.message });
  }
};

// ======================================================
// STEP 3: VOTER VERIFICATION & ATOMIC REAL BALLOTS
// ======================================================

export const verifyVoter = async (req, res) => {
  try {
    const election = await findElectionOrFail(req.params.electionId, res);
    if (!election) return;

    if (election.mode !== "REAL") {
      return res.status(400).json({
        error: "Voter verification is only applicable to REAL mode elections",
      });
    }

    if (election.status !== "ACTIVE") {
      return res.status(400).json({
        error: `Election is currently ${election.status}. Voting is only allowed when ACTIVE`,
      });
    }

    const voterId = String(req.body.voterId || "").trim();
    if (!voterId) {
      return res.status(400).json({ error: "voterId is required" });
    }

    const voter = await Voter.findOne({ electionId: election._id, voterId }).lean();
    if (!voter) {
      return res.status(404).json({
        error: "Voter ID is not registered for this election",
      });
    }

    if (voter.hasVoted) {
      return res.status(409).json({
        error: "This Voter ID has already submitted a ballot",
      });
    }

    const candidates = await Candidate.find({ electionId: election._id })
      .sort({ createdAt: 1 })
      .lean();

    res.json({
      valid: true,
      voterId: voter.voterId,
      election: {
        _id: election._id,
        title: election.title,
        status: election.status,
      },
      candidates,
    });
  } catch (err) {
    console.error("verifyVoter error:", err);
    res.status(500).json({ error: err.message });
  }
};

export const submitBallot = async (req, res) => {
  try {
    const election = await findElectionOrFail(req.params.electionId, res);
    if (!election) return;

    if (election.mode !== "REAL") {
      return res.status(400).json({
        error: "Direct ballot submission is only allowed in REAL mode elections",
      });
    }

    if (election.status !== "ACTIVE") {
      return res.status(400).json({
        error: `Election is ${election.status}. Voting is closed`,
      });
    }

    const voterId = String(req.body.voterId || "").trim();
    if (!voterId) {
      return res.status(400).json({ error: "voterId is required" });
    }

    const candidates = await Candidate.find({ electionId: election._id }).lean();
    if (candidates.length < 2) {
      return res.status(400).json({ error: "Election candidates not configured" });
    }

    let resolvedPrefs;
    try {
      resolvedPrefs = resolvePreferences(req.body.preferences, candidates);
    } catch (validationErr) {
      return res.status(400).json({ error: validationErr.message });
    }

    if (resolvedPrefs.length !== candidates.length) {
      return res.status(400).json({
        error: `You must rank all ${candidates.length} candidates`,
      });
    }

    // Atomic check-and-flip to prevent race-condition double voting
    const lockedVoter = await Voter.findOneAndUpdate(
      { electionId: election._id, voterId, hasVoted: false },
      { $set: { hasVoted: true, votedAt: new Date() } },
      { new: true },
    );

    if (!lockedVoter) {
      const existingVoter = await Voter.findOne({
        electionId: election._id,
        voterId,
      }).lean();

      if (!existingVoter) {
        return res.status(404).json({
          error: "Voter ID is not registered for this election",
        });
      }
      return res.status(409).json({
        error: "This Voter ID has already voted",
      });
    }

    try {
      const ballot = await Ballot.create({
        electionId: election._id,
        voterId,
        preferences: resolvedPrefs,
      });

      return res.status(201).json({
        message: "Ballot recorded successfully",
        ballotId: ballot._id,
        voterId: ballot.voterId,
        submittedAt: ballot.createdAt,
        collection: "ballots",
      });
    } catch (ballotErr) {
      // Roll back hasVoted flag if ballot insert failed unexpectedly
      await Voter.updateOne(
        { _id: lockedVoter._id },
        { $set: { hasVoted: false, votedAt: null } },
      );
      throw ballotErr;
    }
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        error: "Duplicate ballot rejected for this Voter ID",
      });
    }
    console.error("submitBallot error:", err);
    res.status(500).json({ error: err.message });
  }
};

export const getRealBallots = async (req, res) => {
  try {
    const election = await findElectionOrFail(req.params.electionId, res);
    if (!election) return;

    if (election.mode !== "REAL") {
      return res.status(400).json({
        error: "Real ballots are only stored for REAL mode elections",
      });
    }

    const ballots = await Ballot.find({ electionId: election._id })
      .sort({ createdAt: 1 })
      .lean();

    res.json({
      count: ballots.length,
      maxVoters: election.maxVoters,
      collection: "ballots",
      ballots,
    });
  } catch (err) {
    console.error("getRealBallots error:", err);
    res.status(500).json({ error: err.message });
  }
};
