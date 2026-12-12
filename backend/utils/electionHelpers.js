import crypto from "crypto";
import mongoose from "mongoose";
import Election from "../models/Election.js";

/**
 * Generates a one-way HMAC-SHA256 receipt hash so ballots cannot be linked back to a voterId.
 */
export function hashVoterReceipt(electionId, voterId) {
  const secret =
    process.env.BALLOT_SECRET || process.env.ADMIN_KEY || "dev-ballot-secret";
  return crypto
    .createHmac("sha256", secret)
    .update(`${electionId}:${voterId}`)
    .digest("hex");
}

/**
 * Validates an ObjectId and fetches the corresponding Election document.
 * Sends an appropriate HTTP error response and returns null if invalid/missing.
 */
export async function findElectionOrFail(electionId, res) {
  if (!mongoose.Types.ObjectId.isValid(electionId)) {
    res.status(400).json({ error: "Invalid election ID format" });
    return null;
  }

  const election = await Election.findById(electionId);
  if (!election) {
    res.status(404).json({ error: "Election not found" });
    return null;
  }

  return election;
}

/**
 * Normalizes a ballot's preferences (candidate IDs or exact candidate names) into
 * unique Candidate _id strings belonging to the given election.
 */
export function resolvePreferences(rawPreferences, candidates) {
  if (!Array.isArray(rawPreferences) || rawPreferences.length === 0) {
    throw new Error("Ballot preferences must be a non-empty array");
  }

  const byId = new Map();
  const byName = new Map();

  for (const c of candidates) {
    const idStr = String(c._id);
    byId.set(idStr, idStr);
    byName.set(c.name.trim(), idStr);
  }

  const resolved = [];
  const seen = new Set();

  for (const entry of rawPreferences) {
    const token = String(entry ?? "").trim();
    const mappedId = byId.get(token) || byName.get(token);

    if (!mappedId) {
      throw new Error(`Unknown candidate in preferences: "${token}"`);
    }
    if (seen.has(mappedId)) {
      throw new Error(`Duplicate candidate in preferences: "${token}"`);
    }

    seen.add(mappedId);
    resolved.push(mappedId);
  }

  return resolved;
}
