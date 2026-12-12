import mongoose from "mongoose";

const electionSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    mode: {
      type: String,
      enum: ["REAL", "DEMO"],
      required: true,
      default: "REAL",
    },
    maxVoters: {
      type: Number,
      required: true,
      min: 1,
    },
    status: {
      type: String,
      enum: ["CREATED", "ACTIVE", "ENDED"],
      default: "CREATED",
    },
    votingToken: {
      type: String,
      unique: true,
      sparse: true,
    },
    category: {
      type: String,
      trim: true,
      default: "",
    },
    requiredVoterFields: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true },
);

export default mongoose.model("Election", electionSchema);
