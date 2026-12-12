import Candidate from "../models/Candidate.js";
import Result from "../models/Result.js";
import Round from "../models/Round.js";
import { findElectionOrFail } from "../utils/electionHelpers.js";

export const getResult = async (req, res) => {
  try {
    const election = await findElectionOrFail(req.params.id, res);
    if (!election) return;

    const [result, roundDocs, candidates] = await Promise.all([
      Result.findOne({ electionId: election._id }).lean(),
      Round.find({ electionId: election._id }).sort({ roundNumber: 1 }).lean(),
      Candidate.find({ electionId: election._id }).sort({ createdAt: 1 }).lean(),
    ]);

    if (!result) {
      return res.status(404).json({
        error: "Result has not been calculated yet for this election",
      });
    }

    const rounds = roundDocs.map((r) => ({
      round: r.roundNumber,
      roundNumber: r.roundNumber,
      votes: r.votes || {},
      tie: r.tie || [],
      tiebreak: r.tiebreak || [],
      redistribution: r.redistribution || null,
      eliminated: r.eliminated || null,
      winner: r.winner || null,
    }));

    res.json({
      electionId: election._id,
      title: election.title,
      mode: election.mode,
      status: election.status,
      winner: result.winner,
      winnerCandidateId: result.winnerCandidateId,
      isTie: Boolean(result.isTie),
      tiedCandidates: result.tiedCandidates || [],
      totalBallots: result.totalBallots,
      totalRounds: result.totalRounds,
      auditHash: result.auditHash || null,
      candidates,
      rounds,
    });
  } catch (error) {
    console.error("getResult error:", error);
    res.status(500).json({ error: error.message });
  }
};
