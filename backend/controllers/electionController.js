import { v4 as uuidv4 } from "uuid";
import Election from "../models/Election.js";
import Candidate from "../models/Candidate.js";
import Voter from "../models/Voter.js";
import Ballot from "../models/Ballot.js";
import DemoBallot from "../models/DemoBallot.js";
import Round from "../models/Round.js";
import Result from "../models/Result.js";
import { findElectionOrFail } from "../utils/electionHelpers.js";
import { runElectionFromData } from "../utils/runElection.js";

/**
 * Helper to gather candidate, voter, and ballot counts for an election.
 */
async function getElectionStats(election) {
  const [candidatesCount, votersRegistered, votesCast] = await Promise.all([
    Candidate.countDocuments({ electionId: election._id }),
    election.mode === "REAL"
      ? Voter.countDocuments({ electionId: election._id })
      : Promise.resolve(0),
    election.mode === "DEMO"
      ? DemoBallot.countDocuments({ electionId: election._id })
      : Ballot.countDocuments({ electionId: election._id }),
  ]);

  return {
    candidatesCount,
    votersRegistered,
    votesCast,
    maxVoters: election.maxVoters,
  };
}

export const createElection = async (req, res) => {
  try {
    const { title, mode = "REAL", maxVoters } = req.body;

    if (!title || !String(title).trim()) {
      return res.status(400).json({ error: "Election title is required" });
    }

    const normalizedMode = String(mode).toUpperCase();
    if (!["REAL", "DEMO"].includes(normalizedMode)) {
      return res.status(400).json({ error: "Mode must be REAL or DEMO" });
    }

    const parsedMaxVoters = Number(maxVoters);
    if (!Number.isInteger(parsedMaxVoters) || parsedMaxVoters < 1) {
      return res
        .status(400)
        .json({ error: "maxVoters must be a positive integer" });
    }

    const election = await Election.create({
      title: String(title).trim(),
      mode: normalizedMode,
      maxVoters: parsedMaxVoters,
      status: "CREATED",
      votingToken: uuidv4().replace(/-/g, "").slice(0, 12),
    });

    res.status(201).json(election);
  } catch (err) {
    console.error("createElection error:", err);
    res.status(500).json({ error: err.message });
  }
};

export const listElections = async (req, res) => {
  try {
    const filter = {};
    if (req.query.status) {
      filter.status = String(req.query.status).toUpperCase();
    }
    if (req.query.mode) {
      filter.mode = String(req.query.mode).toUpperCase();
    }

    const elections = await Election.find(filter).sort({ createdAt: -1 }).lean();

    const enriched = await Promise.all(
      elections.map(async (election) => ({
        ...election,
        stats: await getElectionStats(election),
      })),
    );

    res.json(enriched);
  } catch (err) {
    console.error("listElections error:", err);
    res.status(500).json({ error: err.message });
  }
};

export const getElectionById = async (req, res) => {
  try {
    const election = await findElectionOrFail(req.params.electionId, res);
    if (!election) return;

    const [candidates, stats] = await Promise.all([
      Candidate.find({ electionId: election._id }).sort({ createdAt: 1 }).lean(),
      getElectionStats(election),
    ]);

    res.json({ election, candidates, stats });
  } catch (err) {
    console.error("getElectionById error:", err);
    res.status(500).json({ error: err.message });
  }
};

export const startElection = async (req, res) => {
  try {
    const election = await findElectionOrFail(req.params.electionId, res);
    if (!election) return;

    if (election.status !== "CREATED") {
      return res.status(400).json({
        error: `Cannot start election in ${election.status} status`,
      });
    }

    const candidateCount = await Candidate.countDocuments({
      electionId: election._id,
    });
    if (candidateCount < 2) {
      return res.status(400).json({
        error: "At least 2 candidates are required before starting an election",
      });
    }

    if (!election.votingToken) {
      election.votingToken = uuidv4().replace(/-/g, "").slice(0, 12);
    }
    election.status = "ACTIVE";
    await election.save();

    res.json({
      election,
      votingPath: `/vote/${election._id}?token=${election.votingToken}`,
    });
  } catch (err) {
    console.error("startElection error:", err);
    res.status(500).json({ error: err.message });
  }
};

export const stopElection = async (req, res) => {
  try {
    const election = await findElectionOrFail(req.params.electionId, res);
    if (!election) return;

    if (election.status !== "ACTIVE") {
      return res.status(400).json({
        error: `Cannot stop election in ${election.status} status`,
      });
    }

    election.status = "ENDED";
    await election.save();

    res.json({ election });
  } catch (err) {
    console.error("stopElection error:", err);
    res.status(500).json({ error: err.message });
  }
};

export const getPublicElection = async (req, res) => {
  try {
    const election = await findElectionOrFail(req.params.electionId, res);
    if (!election) return;

    const { token } = req.query;
    if (token && election.votingToken && token !== election.votingToken) {
      return res.status(403).json({ error: "Invalid voting link token" });
    }

    const candidates = await Candidate.find({ electionId: election._id })
      .sort({ createdAt: 1 })
      .lean();

    res.json({
      election: {
        _id: election._id,
        title: election.title,
        mode: election.mode,
        status: election.status,
        maxVoters: election.maxVoters,
      },
      candidates,
    });
  } catch (err) {
    console.error("getPublicElection error:", err);
    res.status(500).json({ error: err.message });
  }
};

export const calculateResult = async (req, res) => {
  try {
    const election = await findElectionOrFail(req.params.electionId, res);
    if (!election) return;

    const candidates = await Candidate.find({ electionId: election._id })
      .sort({ createdAt: 1 })
      .lean();

    if (candidates.length < 2) {
      return res.status(400).json({
        error: "At least 2 candidates are required to calculate results",
      });
    }

    const ballots =
      election.mode === "DEMO"
        ? await DemoBallot.find({ electionId: election._id })
            .sort({ createdAt: 1 })
            .lean()
        : await Ballot.find({ electionId: election._id })
            .sort({ createdAt: 1 })
            .lean();

    if (ballots.length === 0) {
      return res.status(400).json({
        error: `No ballots found in ${election.mode === "DEMO" ? "demoballots" : "ballots"} for this election`,
      });
    }

    const output = await runElectionFromData(candidates, ballots);

    // Replace any previous round breakdown and upsert final result
    await Round.deleteMany({ electionId: election._id });
    if (output.rounds.length > 0) {
      await Round.insertMany(
        output.rounds.map((r) => ({
          electionId: election._id,
          roundNumber: r.round,
          votes: r.votes,
          tie: r.tie,
          tiebreak: r.tiebreak,
          redistribution: r.redistribution,
          eliminated: r.eliminated,
          winner: r.winner,
        })),
      );
    }

    await Result.findOneAndUpdate(
      { electionId: election._id },
      {
        electionId: election._id,
        winner: output.winner,
        winnerCandidateId: output.winnerCandidateId,
        isTie: Boolean(output.isTie),
        tiedCandidates: output.tiedCandidates || [],
        totalBallots: ballots.length,
        totalRounds: output.rounds.length,
      },
      { upsert: true, new: true },
    );

    const payload = {
      electionId: election._id,
      title: election.title,
      mode: election.mode,
      status: election.status,
      totalBallots: ballots.length,
      totalRounds: output.rounds.length,
      winner: output.winner,
      winnerCandidateId: output.winnerCandidateId,
      isTie: Boolean(output.isTie),
      tiedCandidates: output.tiedCandidates || [],
      candidates,
      rounds: output.rounds,
    };

    const io = req.app.get("io");
    if (io) {
      io.to(`election:${election._id}`).emit("election_result", payload);
    }

    res.json(payload);
  } catch (err) {
    console.error("calculateResult error:", err);
    res.status(500).json({ error: err.message });
  }
};
