import mongoose from "mongoose";

const candidateSchema = new mongoose.Schema(
  {
    electionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Election",
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    party: {
      type: String,
      trim: true,
      default: "",
    },
    photo: {
      type: String,
      default: "",
    },
    logo: {
      type: String,
      default: "",
    },
  },
  { timestamps: true },
);

export default mongoose.model("Candidate", candidateSchema);
