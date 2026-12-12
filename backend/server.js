import http from "http";
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import compression from "compression";
import rateLimit from "express-rate-limit";
import { Server } from "socket.io";

import Election from "./models/Election.js";
import adminRoutes from "./routes/adminRoutes.js";
import electionRoutes from "./routes/electionRoutes.js";
import candidateRoutes from "./routes/candidateRoutes.js";
import ballotRoutes from "./routes/ballotRoutes.js";
import resultRoutes from "./routes/resultRoutes.js";
import { STORAGE_DIR } from "./middleware/upload.js";

dotenv.config();

const app = express();
const httpServer = http.createServer(app);

const allowedOrigins = new Set([
  "http://localhost:5173", // Unified Frontend (Vite)
  "http://localhost:3000", // Legacy CRA fallback
  ...(process.env.CLIENT_URL
    ? process.env.CLIENT_URL.split(",").map((s) => s.trim())
    : []),
]);

const corsOriginValidator = (origin, callback) => {
  if (!origin || allowedOrigins.has(origin)) {
    return callback(null, true);
  }
  return callback(new Error("CORS origin not allowed"));
};

const io = new Server(httpServer, {
  cors: {
    origin: corsOriginValidator,
    credentials: true,
  },
});

io.on("connection", (socket) => {
  socket.on("join_election", (electionId) => {
    if (electionId) {
      socket.join(`election:${electionId}`);
    }
  });
});

app.set("io", io);

app.use(
  cors({
    origin: corsOriginValidator,
    credentials: true,
  }),
);

app.use(compression());
app.use(express.json());
app.use("/storage", express.static(STORAGE_DIR, { maxAge: "7d" }));

const voterLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many voting requests, please try again later" },
});
app.use("/election/:electionId/register", voterLimiter);
app.use("/election/:electionId/verify-voter", voterLimiter);
app.use("/election/:electionId/vote", voterLimiter);

app.get("/health", (_req, res) => {
  res.json({
    ok: true,
    dbState: mongoose.connection.readyState,
    dbName: mongoose.connection.name,
  });
});

app.use("/admin", adminRoutes);
app.use("/election", electionRoutes);
app.use("/election", candidateRoutes);
app.use("/election", ballotRoutes);
app.use("/", resultRoutes);

// Multer & middleware JSON error handler
app.use((err, _req, res, _next) => {
  console.error("Express error:", err.message);
  res.status(400).json({ error: err.message });
});

try {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("MongoDB Connected:", mongoose.connection.name);

  const election = await Election.findOne().sort({ _id: -1 });

  if (election) {
    console.log("\nLatest Election Found:");
    console.log("Election ID:", election._id);
    console.log(
      `Run Election Result: http://localhost:${process.env.PORT}/election/run/${election._id}\n`,
    );
  } else {
    console.log("No elections found in database yet");
  }
} catch (err) {
  console.error("MongoDB Error:", err);
}

httpServer.listen(process.env.PORT, () => {
  console.log("Server running on port", process.env.PORT);
});
