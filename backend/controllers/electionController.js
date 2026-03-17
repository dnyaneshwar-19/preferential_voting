import { runElectionFromFile } from "../utils/runElection.js";

export const calculateResult = async (req, res) => {
  const { electionId } = req.params; // (optional, not used now)

  try {
    const result = await runElectionFromFile("./cpp/input.txt");

    res.json(result); // ✅ send JSON (correct for React)
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};
