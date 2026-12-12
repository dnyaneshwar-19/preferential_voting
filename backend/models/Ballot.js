import mongoose from "mongoose";

const ballotSchema = new mongoose.Schema(
  {
    electionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Election",
      required: true,
      index: true,
    },
    receiptHash: {
      type: String,
      required: true,
      trim: true,
    },
    preferences: {
      type: [String],
      required: true,
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: "Ballot must contain at least one preference",
      },
    },
  },
  { timestamps: true },
);

ballotSchema.index({ electionId: 1, receiptHash: 1 }, { unique: true });

export default mongoose.model("Ballot", ballotSchema);
