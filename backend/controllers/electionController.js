import { runElection } from "../utils/runElection.js";

export const calculateResult = async (req, res) => {
  const { electionId } = req.params;

  try {
    const output = await runElection(electionId);

    res.set("Content-Type", "text/plain");
    res.send(output);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
