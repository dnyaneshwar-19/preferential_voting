function parseElectionOutput(output) {
  if (!output) {
    throw new Error("No output received from C++");
  }

  const lines = output
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  const rounds = [];
  let currentRound = null;
  let currentTieBreak = null;
  let mode = null;
  let finalWinner = null;
  let isTie = false;
  const tiedCandidates = [];

  for (const line of lines) {
    if (line.startsWith("ROUND")) {
      if (currentRound) rounds.push(currentRound);

      const parts = line.split(/\s+/).filter(Boolean);

      currentRound = {
        round: parseInt(parts[1], 10) || rounds.length + 1,
        votes: {},
        tie: [],
        tiebreak: [],
        redistribution: null,
        eliminated: null,
        winner: null,
      };

      mode = null;
    } else if (line.startsWith("Vote Count")) {
      mode = "votes";
    } else if (line.startsWith("Tie between candidates")) {
      isTie = true;
      mode = "complete_tie";
    } else if (line.startsWith("TIE BETWEEN")) {
      if (currentRound) {
        currentRound.tie = line
          .replace("TIE BETWEEN:", "")
          .trim()
          .split(/\s+/)
          .filter(Boolean);
      }
    } else if (line.startsWith("TIEBREAK PREF")) {
      const parts = line.split(/\s+/).filter(Boolean);
      const pref = parseInt(parts[2], 10);

      currentTieBreak = { pref, counts: {} };

      if (currentRound) {
        currentRound.tiebreak.push(currentTieBreak);
      }

      mode = "tiebreak";
    } else if (line.startsWith("REDISTRIBUTION FROM")) {
      const from = line.split("FROM")[1]?.trim();

      if (currentRound) {
        currentRound.redistribution = {
          from,
          ballots: 0,
          to: {},
        };
      }

      mode = "redistribution";
    } else if (line.startsWith("BALLOTS")) {
      const val = line.split(":")[1];
      if (currentRound?.redistribution) {
        currentRound.redistribution.ballots = parseInt(val, 10) || 0;
      }
    } else if (line.startsWith("Eliminated")) {
      const name = line.split(":")[1]?.trim();
      if (currentRound) currentRound.eliminated = name;
      mode = null;
    } else if (line.startsWith("Winner")) {
      const winnerName = line.split(":")[1]?.trim();

      if (currentRound) {
        currentRound.winner = winnerName;
        rounds.push(currentRound);
        currentRound = null;
      }

      finalWinner = winnerName;

      return {
        winner: finalWinner,
        isTie: false,
        tiedCandidates: [],
        rounds,
      };
    } else if (mode === "complete_tie" && !line.startsWith("=")) {
      tiedCandidates.push(line);
      if (currentRound && !currentRound.tie.includes(line)) {
        currentRound.tie.push(line);
      }
    } else if (line.includes(":")) {
      const [key, val] = line.split(":");
      const name = key.trim();
      const value = parseInt(val.trim(), 10);

      if (mode === "votes" && currentRound) {
        currentRound.votes[name] = value;
      } else if (mode === "tiebreak" && currentTieBreak) {
        currentTieBreak.counts[name] = value;
      } else if (mode === "redistribution" && currentRound?.redistribution) {
        currentRound.redistribution.to[name] = value;
      }
    }
  }

  if (currentRound) rounds.push(currentRound);

  return {
    winner: finalWinner,
    isTie,
    tiedCandidates,
    rounds,
  };
}

export default parseElectionOutput;
