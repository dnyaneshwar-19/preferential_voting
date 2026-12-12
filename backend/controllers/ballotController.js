import bcrypt from "bcryptjs";
import { v4 as uuidv4 } from "uuid";
import Candidate from "../models/Candidate.js";
import Voter from "../models/Voter.js";
import Ballot from "../models/Ballot.js";
import DemoBallot from "../models/DemoBallot.js";
import {
  findElectionOrFail,
  hashVoterReceipt,
  resolvePreferences,
} from "../utils/electionHelpers.js";

/**
 * Parses bulk voter rows from either structured array or CSV/tab-separated text.
 * Expected text columns: voterId, name, dob, photo, password, ...requiredVoterFields
 */
function parseVoterInputs(body, requiredFields = []) {
  if (Array.isArray(body.voters)) {
    return body.voters;
  }

  if (typeof body.votersText === "string") {
    const lines = body.votersText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    return lines.map((line) => {
      const cols = line.split(/[\t,]+/).map((c) => c.trim());
      const [voterId, name, dob, photo, password, ...rest] = cols;
      const customFields = {};
      requiredFields.forEach((field, idx) => {
        customFields[field] = rest[idx] ?? "";
      });
      return { voterId, name, dob, photo, password, customFields };
    });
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
        error: "Voter lists are only used in REAL mode elections",
      });
    }

    if (election.status === "ENDED") {
      return res
        .status(400)
        .json({ error: "Cannot add voters to an ENDED election" });
    }

    const requiredFields = election.requiredVoterFields || [];
    const parsedVoters = parseVoterInputs(req.body, requiredFields);

    if (parsedVoters.length === 0) {
      return res.status(400).json({
        error: "Provide voters (array) or votersText (CSV/tab-separated rows)",
      });
    }

    const existingDocs = await Voter.find({ electionId: election._id })
      .select("voterId")
      .lean();
    const existingSet = new Set(existingDocs.map((v) => v.voterId));

    const batchSet = new Set();
    const toInsert = [];
    let skippedDuplicates = 0;

    for (let i = 0; i < parsedVoters.length; i++) {
      const row = parsedVoters[i] || {};
      const voterId = String(row.voterId || "").trim();
      const name = String(row.name || "").trim();
      const dob = String(row.dob || "").trim();
      const photo = String(row.photo || "").trim();
      const password = String(row.password || "");
      const customFields = row.customFields || {};

      if (!voterId || !name || !dob || !photo || !password) {
        return res.status(400).json({
          error: `Row #${i + 1}: voterId, name, dob, photo, and password are all required`,
        });
      }

      for (const field of requiredFields) {
        if (!String(customFields[field] || "").trim()) {
          return res.status(400).json({
            error: `Row #${i + 1} (${voterId}): required custom field "${field}" is missing`,
          });
        }
      }

      if (existingSet.has(voterId) || batchSet.has(voterId)) {
        skippedDuplicates++;
        continue;
      }
      batchSet.add(voterId);

      const cleanCustom = {};
      for (const field of requiredFields) {
        cleanCustom[field] = String(customFields[field]).trim();
      }

      const passwordHash = await bcrypt.hash(password, 10);
      toInsert.push({
        electionId: election._id,
        voterId,
        name,
        dob,
        photo,
        passwordHash,
        customFields: cleanCustom,
        verificationStatus: "NOT_REQUESTED",
        hasVoted: false,
      });
    }

    if (existingDocs.length + toInsert.length > election.maxVoters) {
      return res.status(400).json({
        error: `Adding ${toInsert.length} voters exceeds maxVoters (${election.maxVoters}). Current: ${existingDocs.length}`,
      });
    }

    if (toInsert.length > 0) {
      await Voter.insertMany(toInsert);
    }

    res.status(201).json({
      insertedCount: toInsert.length,
      skippedDuplicates,
      totalVoters: existingDocs.length + toInsert.length,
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
        error: "Voter lists are only available in REAL mode elections",
      });
    }

    const voters = await Voter.find({ electionId: election._id })
      .select("-passwordHash")
      .sort({ createdAt: 1 })
      .lean();

    const votedCount = voters.filter((v) => v.hasVoted).length;
    const pendingApprovalCount = voters.filter(
      (v) => v.verificationStatus === "PENDING_APPROVAL",
    ).length;

    res.json({
      totalRegistered: voters.length,
      votedCount,
      pendingApprovalCount,
      maxVoters: election.maxVoters,
      voters,
    });
  } catch (err) {
    console.error("getVoters error:", err);
    res.status(500).json({ error: err.message });
  }
};

export const approveAllVoters = async (req, res) => {
  try {
    const election = await findElectionOrFail(req.params.electionId, res);
    if (!election) return;

    const pendingVoters = await Voter.find({
      electionId: election._id,
      verificationStatus: "PENDING_APPROVAL",
      hasVoted: false,
    })
      .select("voterId")
      .lean();

    if (pendingVoters.length === 0) {
      return res.json({ approvedCount: 0 });
    }

    await Voter.updateMany(
      {
        electionId: election._id,
        verificationStatus: "PENDING_APPROVAL",
        hasVoted: false,
      },
      {
        $set: {
          verificationStatus: "APPROVED",
          verifiedByAdminAt: new Date(),
        },
      },
    );

    const io = req.app.get("io");
    if (io) {
      for (const v of pendingVoters) {
        io.to(`election:${election._id}`).emit("voter_verification_updated", {
          electionId: String(election._id),
          voterId: v.voterId,
          status: "APPROVED",
        });
      }
    }

    res.json({ approvedCount: pendingVoters.length });
  } catch (err) {
    console.error("approveAllVoters error:", err);
    res.status(500).json({ error: err.message });
  }
};

export const registerVoter = async (req, res) => {
  try {
    const election = await findElectionOrFail(req.params.electionId, res);
    if (!election) return;

    if (election.mode !== "REAL") {
      return res.status(400).json({
        error: "Self-registration is only available for REAL mode elections",
      });
    }

    if (election.status === "ENDED") {
      return res.status(400).json({
        error: "Registration is closed because the election has ended",
      });
    }

    const currentCount = await Voter.countDocuments({
      electionId: election._id,
    });
    if (currentCount >= election.maxVoters) {
      return res.status(400).json({
        error: `Voter limit reached (${election.maxVoters})`,
      });
    }

    const name = String(req.body.name || "").trim();
    const dob = String(req.body.dob || "").trim();
    const password = String(req.body.password || "");
    const photo = req.file
      ? `/storage/${req.file.filename}`
      : String(req.body.photo || "").trim();

    if (!name || !dob || !photo || !password) {
      return res.status(400).json({
        error: "name, dob, photo, and password are all required",
      });
    }

    if (password.length < 4) {
      return res.status(400).json({
        error: "Password must be at least 4 characters",
      });
    }

    let rawCustom = req.body.customFields || {};
    if (typeof rawCustom === "string") {
      try {
        rawCustom = JSON.parse(rawCustom);
      } catch {
        rawCustom = {};
      }
    }

    const cleanCustom = {};
    for (const field of election.requiredVoterFields || []) {
      const val = String(rawCustom[field] || "").trim();
      if (!val) {
        return res.status(400).json({
          error: `Required field "${field}" is missing`,
        });
      }
      cleanCustom[field] = val;
    }

    const voterId = `V-${uuidv4().replace(/-/g, "").slice(0, 6).toUpperCase()}`;
    const passwordHash = await bcrypt.hash(password, 10);

    const voter = await Voter.create({
      electionId: election._id,
      voterId,
      name,
      dob,
      photo,
      passwordHash,
      customFields: cleanCustom,
      verificationStatus: "PENDING_APPROVAL",
      verificationRequestedAt: new Date(),
      hasVoted: false,
    });

    const io = req.app.get("io");
    if (io) {
      io.to(`election:${election._id}`).emit("voter_verification_requested", {
        electionId: String(election._id),
        voterId: voter.voterId,
        name: voter.name,
        dob: voter.dob,
        photo: voter.photo,
        customFields: voter.customFields,
      });
    }

    res.status(201).json({
      voterId: voter.voterId,
      name: voter.name,
      verificationStatus: voter.verificationStatus,
    });
  } catch (err) {
    console.error("registerVoter error:", err);
    res.status(500).json({ error: err.message });
  }
};

export const approveVoter = async (req, res) => {
  try {
    const election = await findElectionOrFail(req.params.electionId, res);
    if (!election) return;

    const voterId = String(req.params.voterId || "").trim();
    const voter = await Voter.findOneAndUpdate(
      { electionId: election._id, voterId, hasVoted: false },
      {
        $set: {
          verificationStatus: "APPROVED",
          verifiedByAdminAt: new Date(),
        },
      },
      { returnDocument: "after" },
    ).select("-passwordHash");

    if (!voter) {
      return res
        .status(404)
        .json({ error: "Voter not found or has already voted" });
    }

    const io = req.app.get("io");
    if (io) {
      io.to(`election:${election._id}`).emit("voter_verification_updated", {
        electionId: String(election._id),
        voterId,
        status: "APPROVED",
      });
    }

    res.json({ voter });
  } catch (err) {
    console.error("approveVoter error:", err);
    res.status(500).json({ error: err.message });
  }
};

export const rejectVoter = async (req, res) => {
  try {
    const election = await findElectionOrFail(req.params.electionId, res);
    if (!election) return;

    const voterId = String(req.params.voterId || "").trim();
    const voter = await Voter.findOneAndUpdate(
      { electionId: election._id, voterId, hasVoted: false },
      {
        $set: {
          verificationStatus: "REJECTED",
          verifiedByAdminAt: new Date(),
        },
      },
      { returnDocument: "after" },
    ).select("-passwordHash");

    if (!voter) {
      return res
        .status(404)
        .json({ error: "Voter not found or has already voted" });
    }

    const io = req.app.get("io");
    if (io) {
      io.to(`election:${election._id}`).emit("voter_verification_updated", {
        electionId: String(election._id),
        voterId,
        status: "REJECTED",
      });
    }

    res.json({ voter });
  } catch (err) {
    console.error("rejectVoter error:", err);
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

    const token = String(req.body.token || req.query.token || "").trim();
    if (election.votingToken && token !== election.votingToken) {
      return res.status(403).json({ error: "Invalid or missing voting token" });
    }

    const voterId = String(req.body.voterId || "").trim();
    const password = String(req.body.password || "");
    const name = String(req.body.name || "").trim();
    const dob = String(req.body.dob || "").trim();
    const customFields = req.body.customFields || {};

    if (!voterId || !password || !name || !dob) {
      return res.status(400).json({
        error: "voterId, password, name, and dob are all required",
      });
    }

    const voter = await Voter.findOne({ electionId: election._id, voterId });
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

    const passwordOk = await bcrypt.compare(password, voter.passwordHash);
    if (!passwordOk) {
      return res.status(401).json({ error: "Invalid voter password" });
    }

    if (
      voter.name.trim().toLowerCase() !== name.toLowerCase() ||
      voter.dob.trim() !== dob
    ) {
      return res.status(401).json({
        error: "Voter name or date of birth does not match our records",
      });
    }

    for (const field of election.requiredVoterFields || []) {
      const expected = String(voter.customFields?.[field] || "").trim();
      const provided = String(customFields[field] || "").trim();
      if (!provided || expected !== provided) {
        return res.status(401).json({
          error: `Field "${field}" does not match our records`,
        });
      }
    }

    const candidates = await Candidate.find({ electionId: election._id })
      .sort({ createdAt: 1 })
      .lean();

    if (voter.verificationStatus === "APPROVED") {
      return res.json({
        valid: true,
        status: "APPROVED",
        voterId: voter.voterId,
        election: {
          _id: election._id,
          title: election.title,
          status: election.status,
        },
        candidates,
      });
    }

    voter.verificationStatus = "PENDING_APPROVAL";
    voter.verificationRequestedAt = new Date();
    await voter.save();

    const io = req.app.get("io");
    if (io) {
      io.to(`election:${election._id}`).emit("voter_verification_requested", {
        electionId: String(election._id),
        voterId: voter.voterId,
        name: voter.name,
        dob: voter.dob,
        photo: voter.photo,
        customFields: voter.customFields,
      });
    }

    res.status(202).json({
      valid: true,
      status: "PENDING_APPROVAL",
      voterId: voter.voterId,
      message: "Details verified. Waiting for admin approval.",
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

    const token = String(req.body.token || req.query.token || "").trim();
    if (election.votingToken && token !== election.votingToken) {
      return res.status(403).json({ error: "Invalid or missing voting token" });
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

    // Atomic check-and-flip: must be APPROVED and not yet voted
    const lockedVoter = await Voter.findOneAndUpdate(
      {
        electionId: election._id,
        voterId,
        hasVoted: false,
        verificationStatus: "APPROVED",
      },
      { $set: { hasVoted: true, votedAt: new Date() } },
      { returnDocument: "after" },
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
      if (existingVoter.hasVoted) {
        return res.status(409).json({
          error: "This Voter ID has already voted",
        });
      }
      return res.status(403).json({
        error: `Voter is not approved to vote yet (status: ${existingVoter.verificationStatus})`,
      });
    }

    try {
      const receiptHash = hashVoterReceipt(election._id, voterId);
      const ballot = await Ballot.create({
        electionId: election._id,
        receiptHash,
        preferences: resolvedPrefs,
      });

      return res.status(201).json({
        message: "Ballot recorded successfully",
        ballotId: ballot._id,
        voterId: lockedVoter.voterId,
        receiptHash,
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
