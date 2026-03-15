import fs from "fs";
import { exec } from "child_process";
import Ballot from "../models/Ballot.js";
import Election from "../models/Election.js";
import Candidate from "../models/Candidate.js";

import { insertDemoBallots } from "./demoBallots.js";
import parseElectionOutput from "./parseElectionOutput.js";

export async function runElection(electionId) {
  const election = await Election.findById(electionId);

  // clear old ballots (for clean demo runs)
  await Ballot.deleteMany({ electionId });

  // insert demo ballots
  await insertDemoBallots(electionId);

  // read ballots
  const ballots = await Ballot.find({ electionId });

  const candidateNames = ["A", "B", "C", "D", "E"];

  let input = "";

  input += candidateNames.length + "\n";
  input += ballots.length + "\n";

  candidateNames.forEach((c) => {
    input += c + "\n";
  });

  ballots.forEach((b) => {
    input += b.preferences.join(" ") + "\n";
  });

  fs.writeFileSync("./cpp/input.txt", input);

  return new Promise((resolve, reject) => {
    exec("cd cpp && pv.exe < input.txt", (error, stdout, stderr) => {
      if (error) {
        reject(error);
        return;
      }

      try {
        // convert C++ output → JSON
        const result = parseElectionOutput(stdout);

        resolve(JSON.stringify(result, null, 2));
      } catch (err) {
        reject(err);
      }
    });
  });
}
