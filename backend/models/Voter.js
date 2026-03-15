import mongoose from "mongoose";

const voterSchema = new mongoose.Schema({
  electionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Election",
    required: true,
  },
  voterId: String,
  hasVoted: {
    type: Boolean,
    default: false,
  },
});

export default mongoose.model("Voter", voterSchema);
