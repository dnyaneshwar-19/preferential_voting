import mongoose from "mongoose";

const ballotSchema = new mongoose.Schema({
  electionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Election",
    required: true,
  },
  voterId: String,
  preferences: [String],
});

export default mongoose.model("Ballot", ballotSchema);
