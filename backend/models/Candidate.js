import mongoose from "mongoose";

const candidateSchema = new mongoose.Schema({
  electionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Election",
    required: true,
  },
  name: String,
  party: String,
  photo: String,
  logo: String,
});

export default mongoose.model("Candidate", candidateSchema);
