import Result from "../models/Result.js";

export const getResult = async (req, res) => {
  try {
    const { id } = req.params;

    // 🔍 Check if result already exists
    let result = await Result.findOne({ electionId: id });

    // ❌ If not found → TEMP MOCK (later replace with C++)
    if (!result) {
      result = {
        electionId: id,
        rounds: [
          {
            round: 1,
            winner: null,
            votes: {
              Pam: 40,
              Jim: 30,
              Dwight: 20,
            },
          },
          {
            round: 2,
            winner: "Pam",
            votes: {
              Pam: 60,
              Jim: 40,
            },
          },
        ],
      };
    }

    // ✅ Always send result
    res.json(result);
  } catch (error) {
    res.status(500).json({
      error: error.message,
    });
  }
};
