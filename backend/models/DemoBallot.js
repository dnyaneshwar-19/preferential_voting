import mongoose from "mongoose";

const demoBallotSchema = new mongoose.Schema(
  {
    electionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Election",
      required: true,
      index: true,
    },
    voterId: {
      type: String,
      required: true,
      trim: true,
    },
    preferences: {
      type: [String],
      required: true,
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: "Demo ballot must contain at least one preference",
      },
    },
  },
  { timestamps: true },
);

demoBallotSchema.index({ electionId: 1, voterId: 1 }, { unique: true });

export default mongoose.model("DemoBallot", demoBallotSchema);
