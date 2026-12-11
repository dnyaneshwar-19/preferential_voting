import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { spawn } from "child_process";
import parseElectionOutput from "./parseElectionOutput.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CPP_DIR = path.resolve(__dirname, "../cpp");
const PV_EXE = path.join(CPP_DIR, process.platform === "win32" ? "pv.exe" : "pv");

/**
 * Spawns the compiled C++ IRV executable with stdin input and returns stdout.
 */
function executeCpp(inputText) {
  return new Promise((resolve, reject) => {
    const child = spawn(PV_EXE, [], { cwd: CPP_DIR });
    let stdout = "";
    let stderr = "";

    child.stdout.on("data", (chunk) => {
      stdout += chunk.toString();
    });

    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });

    child.on("error", (err) => {
      reject(new Error(`Failed to launch C++ engine (${PV_EXE}): ${err.message}`));
    });

    child.on("close", (code) => {
      if (code !== 0) {
        return reject(
          new Error(`C++ engine exited with code ${code}: ${stderr}`),
        );
      }
      resolve(stdout);
    });

    child.stdin.write(inputText);
    child.stdin.end();
  });
}

function mapObjectKeys(obj, idToName) {
  const mapped = {};
  for (const [key, val] of Object.entries(obj || {})) {
    mapped[idToName.get(key) || key] = val;
  }
  return mapped;
}

/**
 * Translates Candidate _id tokens emitted by C++ back into readable candidate names.
 */
function mapParsedOutputToNames(parsed, idToName) {
  const toName = (id) => (id ? idToName.get(id) || id : null);

  return {
    winner: toName(parsed.winner),
    winnerCandidateId: parsed.winner || null,
    isTie: Boolean(parsed.isTie),
    tiedCandidates: (parsed.tiedCandidates || []).map(toName),
    rounds: (parsed.rounds || []).map((r) => ({
      round: r.round,
      votes: mapObjectKeys(r.votes, idToName),
      tie: (r.tie || []).map(toName),
      tiebreak: (r.tiebreak || []).map((tb) => ({
        pref: tb.pref,
        counts: mapObjectKeys(tb.counts, idToName),
      })),
      redistribution: r.redistribution
        ? {
            from: toName(r.redistribution.from),
            ballots: r.redistribution.ballots,
            to: mapObjectKeys(r.redistribution.to, idToName),
          }
        : null,
      eliminated: toName(r.eliminated),
      winner: toName(r.winner),
    })),
  };
}

/**
 * Runs the C++ IRV engine using Candidate and Ballot/DemoBallot documents from MongoDB.
 */
export async function runElectionFromData(candidates, ballots) {
  if (!Array.isArray(candidates) || candidates.length < 2) {
    throw new Error("At least 2 candidates are required to calculate results");
  }
  if (!Array.isArray(ballots) || ballots.length === 0) {
    throw new Error("At least 1 ballot is required to calculate results");
  }

  const idToName = new Map();
  const candidateIds = candidates.map((c) => {
    const id = String(c._id);
    idToName.set(id, c.name);
    return id;
  });

  const lines = [
    String(candidateIds.length),
    String(ballots.length),
    candidateIds.join(" "),
  ];

  for (let i = 0; i < ballots.length; i++) {
    const prefs = ballots[i].preferences || [];
    if (prefs.length !== candidateIds.length) {
      throw new Error(
        `Ballot #${i + 1} has ${prefs.length} preferences; expected ${candidateIds.length}`,
      );
    }
    lines.push(prefs.join(" "));
  }

  const inputText = lines.join("\n") + "\n";
  const stdout = await executeCpp(inputText);
  const parsed = parseElectionOutput(stdout);

  return mapParsedOutputToNames(parsed, idToName);
}

/**
 * Runs the C++ IRV engine directly from a standalone .txt file (legacy/test helper).
 */
export async function runElectionFromFile(filePath) {
  const raw = fs.readFileSync(filePath, "utf-8");
  const lines = raw
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  let pointer = 0;
  const numCandidates = parseInt(lines[pointer++], 10);
  const numVoters = parseInt(lines[pointer++], 10);
  const candidateNames = lines[pointer++].split(/\s+/).filter(Boolean);
  const ballots = lines.slice(pointer);

  if (candidateNames.length !== numCandidates) {
    throw new Error("Candidate count mismatch");
  }
  if (ballots.length !== numVoters) {
    throw new Error("Voter count mismatch");
  }

  ballots.forEach((b, i) => {
    const prefs = b.split(/\s+/).filter(Boolean);
    if (prefs.length !== numCandidates) {
      throw new Error(`Ballot ${i + 1} invalid`);
    }
  });

  const stdout = await executeCpp(raw.endsWith("\n") ? raw : raw + "\n");
  return parseElectionOutput(stdout);
}
