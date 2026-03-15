import mongoose from "mongoose";

const roundSchema = new mongoose.Schema({
  electionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Election",
    required: true,
  },
  roundNumber: Number,
  votes: Object,
  eliminated: String,
});

export default mongoose.model("Round", roundSchema);
