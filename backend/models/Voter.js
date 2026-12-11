import mongoose from "mongoose";

const voterSchema = new mongoose.Schema(
  {
    electionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Election",
      required: true,
    },
    voterId: {
      type: String,
      required: true,
      trim: true,
    },
    hasVoted: {
      type: Boolean,
      default: false,
    },
    votedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
);

voterSchema.index({ electionId: 1, voterId: 1 }, { unique: true });

export default mongoose.model("Voter", voterSchema);
