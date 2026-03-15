import mongoose from "mongoose";

const resultSchema = new mongoose.Schema({
  electionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Election",
    required: true,
  },
  winner: String,
});

export default mongoose.model("Result", resultSchema);
