import mongoose from "mongoose";

const electionSchema = new mongoose.Schema({
  title: String,
  mode: {
    type: String,
    enum: ["REAL", "DEMO"],
  },
  maxVoters: Number,
  status: {
    type: String,
    enum: ["CREATED", "ACTIVE", "ENDED"],
  },
});

export default mongoose.model("Election", electionSchema);
