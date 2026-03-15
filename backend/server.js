import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import resultRoutes from "./routes/resultRoutes.js";

import Election from "./models/Election.js";
import Ballot from "./models/Ballot.js";
import electionRoutes from "./routes/electionRoutes.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.use("/election", electionRoutes);
app.use("/", resultRoutes);

try {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("MongoDB Connected");

  // Find latest election
  const election = await Election.findOne().sort({ _id: -1 });

  if (election) {
    console.log("\nLatest Election Found:");
    console.log("Election ID:", election._id);

    console.log("\nRun Election Result:");
    console.log(
      `http://localhost:${process.env.PORT}/election/run/${election._id}\n`,
    );
  } else {
    console.log("No election found in database");
  }
} catch (err) {
  console.error("MongoDB Error:", err);
}

app.listen(process.env.PORT, () => {
  console.log("Server running on port", process.env.PORT);
});
