import mongoose from "mongoose";

const resultSchema = new mongoose.Schema(
  {
    electionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Election",
      required: true,
      unique: true,
    },
    winner: {
      type: String,
      default: null,
    },
    winnerCandidateId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Candidate",
      default: null,
    },
    totalBallots: {
      type: Number,
      default: 0,
    },
    totalRounds: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true },
);

export default mongoose.model("Result", resultSchema);
