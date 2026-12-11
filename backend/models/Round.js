import mongoose from "mongoose";

const roundSchema = new mongoose.Schema(
  {
    electionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Election",
      required: true,
    },
    roundNumber: {
      type: Number,
      required: true,
    },
    votes: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    tie: {
      type: [String],
      default: [],
    },
    tiebreak: {
      type: [mongoose.Schema.Types.Mixed],
      default: [],
    },
    redistribution: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    eliminated: {
      type: String,
      default: null,
    },
    winner: {
      type: String,
      default: null,
    },
  },
  { timestamps: true },
);

roundSchema.index({ electionId: 1, roundNumber: 1 }, { unique: true });

export default mongoose.model("Round", roundSchema);
