import Ballot from "../models/Ballot.js";

export async function insertDemoBallots(electionId) {
  const ballots = [
    ["A", "C", "B", "D", "E"],
    ["A", "B", "D", "C", "E"],
    ["A", "D", "C", "B", "E"],
    ["B", "C", "A", "D", "E"],
    ["B", "A", "C", "E", "D"],
    ["B", "D", "A", "C", "E"],
    ["C", "B", "A", "E", "D"],
    ["C", "A", "B", "D", "E"],
    ["C", "D", "B", "A", "E"],
    ["C", "E", "A", "B", "D"],
    ["D", "C", "B", "A", "E"],
    ["D", "C", "A", "B", "E"],
    ["D", "A", "B", "C", "E"],
    ["E", "C", "B", "A", "D"],
    ["E", "B", "C", "D", "A"],
    ["E", "A", "C", "D", "B"],
    ["E", "D", "C", "B", "A"],
    ["E", "C", "A", "B", "D"],
    ["E", "B", "A", "C", "D"],
    ["E", "D", "B", "C", "A"],
  ];

  for (let i = 0; i < ballots.length; i++) {
    await Ballot.create({
      electionId,
      voterId: "V" + (i + 1),
      preferences: ballots[i],
    });
  }
}
