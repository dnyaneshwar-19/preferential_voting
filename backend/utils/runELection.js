import fs from "fs";
import { exec } from "child_process";
import parseElectionOutput from "./parseElectionOutput.js";

export async function runElectionFromFile(filePath) {
  // 1. Read TXT file
  const raw = fs.readFileSync(filePath, "utf-8");

  const lines = raw
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  // 2. Use pointer (more reliable)
  let pointer = 0;

  const numCandidates = parseInt(lines[pointer++]);
  const numVoters = parseInt(lines[pointer++]);

  // 3. Candidate parsing (supports inline format)
  const candidateNames = lines[pointer++].split(/\s+/).filter(Boolean);

  const ballots = lines.slice(pointer);

  // 4. VALIDATION
  if (candidateNames.length !== numCandidates) {
    console.log("Parsed:", candidateNames);
    console.log("Expected:", numCandidates);
    throw new Error("Candidate count mismatch");
  }

  if (ballots.length !== numVoters) {
    throw new Error("Voter count mismatch");
  }

  // 5. Validate ballots
  ballots.forEach((b, i) => {
    const prefs = b.split(/\s+/).filter(Boolean);

    if (prefs.length !== numCandidates) {
      throw new Error(`Ballot ${i + 1} invalid`);
    }
  });

  // DEBUG (optional)
  console.log("Running election with:");
  console.log("Candidates:", candidateNames);
  console.log("Voters:", numVoters);

  // 🚫 IMPORTANT: DO NOT overwrite input.txt anymore

  // 6. Run C++ directly using given file
  return new Promise((resolve, reject) => {
    exec(`pv.exe < input.txt`, { cwd: "./cpp" }, (error, stdout, stderr) => {
      if (error) {
        reject(error);
        return;
      }

      try {
        const result = parseElectionOutput(stdout);
        resolve(result);
        console.log("RAW OUTPUT:\n", stdout);
      } catch (err) {
        reject(err);
      }
    });
  });
}
