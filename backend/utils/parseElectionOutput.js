function parseElectionOutput(output) {
  if (!output) {
    throw new Error("No output received from C++");
  }

  const lines = output
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  let rounds = [];
  let currentRound = null;
  let currentTieBreak = null;
  let mode = null;
  let finalWinner = null;

  for (let line of lines) {
    // 🟢 ROUND START
    if (line.startsWith("ROUND")) {
      if (currentRound) rounds.push(currentRound);

      const parts = line.split(/\s+/).filter(Boolean);

      currentRound = {
        round: parseInt(parts[1]) || rounds.length + 1,
        votes: {},
        tie: [],
        tiebreak: [],
        redistribution: null,
        eliminated: null,
        winner: null,
      };

      mode = null;
    }

    // 🟢 VOTE COUNT SECTION
    else if (line.startsWith("Vote Count")) {
      mode = "votes";
    }

    // 🟢 TIE DETECTED
    else if (line.startsWith("TIE BETWEEN")) {
      currentRound.tie = line
        .replace("TIE BETWEEN:", "")
        .trim()
        .split(/\s+/)
        .filter(Boolean);
    }

    // 🟢 TIEBREAK
    else if (line.startsWith("TIEBREAK PREF")) {
      const parts = line.split(/\s+/).filter(Boolean);
      const pref = parseInt(parts[2]);

      currentTieBreak = { pref, counts: {} };

      if (currentRound) {
        currentRound.tiebreak.push(currentTieBreak);
      }

      mode = "tiebreak";
    }

    // 🟢 REDISTRIBUTION START
    else if (line.startsWith("REDISTRIBUTION FROM")) {
      const from = line.split("FROM")[1]?.trim();

      currentRound.redistribution = {
        from,
        ballots: 0,
        to: {},
      };

      mode = "redistribution";
    }

    // 🟢 BALLOT COUNT
    else if (line.startsWith("BALLOTS")) {
      const val = line.split(":")[1];
      if (currentRound?.redistribution) {
        currentRound.redistribution.ballots = parseInt(val) || 0;
      }
    }

    // 🟢 ELIMINATED
    else if (line.startsWith("Eliminated")) {
      const name = line.split(":")[1]?.trim();
      if (currentRound) currentRound.eliminated = name;
      mode = null;
    }

    // 🟢 WINNER FOUND
    else if (line.startsWith("Winner")) {
      const winnerName = line.split(":")[1]?.trim();

      if (currentRound) {
        currentRound.winner = winnerName;
        rounds.push(currentRound);
      }

      finalWinner = winnerName;

      return {
        winner: finalWinner,
        rounds,
      };
    }

    // 🟢 DATA LINES (votes, tiebreak, redistribution)
    else if (line.includes(":")) {
      const [key, val] = line.split(":");
      const name = key.trim();
      const value = parseInt(val.trim());

      if (mode === "votes" && currentRound) {
        currentRound.votes[name] = value;
      } else if (mode === "tiebreak" && currentTieBreak) {
        currentTieBreak.counts[name] = value;
      } else if (mode === "redistribution" && currentRound?.redistribution) {
        currentRound.redistribution.to[name] = value;
      }
    }
  }

  // 🟡 fallback if no explicit winner line
  if (currentRound) rounds.push(currentRound);

  return {
    winner: finalWinner,
    rounds,
  };
}

export default parseElectionOutput;
