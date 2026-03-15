function parseElectionOutput(output) {
  const lines = output.split("\n").map((l) => l.trim());

  let rounds = [];
  let currentRound = null;
  let currentTieBreak = null;
  let mode = null;
  let winner = null;

  for (let line of lines) {
    if (line.startsWith("ROUND")) {
      if (currentRound) rounds.push(currentRound);

      currentRound = {
        round: parseInt(line.split(" ")[1]),
        votes: {},
        tie: [],
        tiebreak: [],
        redistribution: null,
        eliminated: null,
      };

      mode = null;
    } else if (line.startsWith("Vote Count")) {
      mode = "votes";
    } else if (line.startsWith("TIE BETWEEN")) {
      currentRound.tie = line.replace("TIE BETWEEN:", "").trim().split(" ");
    } else if (line.startsWith("TIEBREAK PREF")) {
      const pref = parseInt(line.split(" ")[2]);

      currentTieBreak = { pref, counts: {} };
      currentRound.tiebreak.push(currentTieBreak);

      mode = "tiebreak";
    } else if (line.startsWith("REDISTRIBUTION FROM")) {
      const from = line.split("FROM")[1].trim();

      currentRound.redistribution = {
        from,
        ballots: 0,
        to: {},
      };

      mode = "redistribution";
    } else if (line.startsWith("BALLOTS")) {
      currentRound.redistribution.ballots = parseInt(line.split(":")[1]);
    } else if (line.startsWith("Eliminated")) {
      currentRound.eliminated = line.split(":")[1].trim();

      mode = null;
    } else if (line.startsWith("Winner")) {
      const winnerName = line.split(":")[1].trim();

      currentRound = {
        round: currentRound.round,
        votes: currentRound.votes,
        winner: winnerName,
      };

      rounds.push(currentRound);

      return { rounds };
    } else if (line.includes(":")) {
      const [key, val] = line.split(":");
      const name = key.trim();
      const value = parseInt(val.trim());

      if (mode === "votes") {
        currentRound.votes[name] = value;
      } else if (mode === "tiebreak") {
        currentTieBreak.counts[name] = value;
      } else if (mode === "redistribution") {
        currentRound.redistribution.to[name] = value;
      }
    }
  }

  if (currentRound) rounds.push(currentRound);

  return {
    winner,
    rounds,
  };
}

export default parseElectionOutput;
