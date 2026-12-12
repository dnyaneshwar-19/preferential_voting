import mongoose from "mongoose";

const voterSchema = new mongoose.Schema(
  {
    electionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Election",
      required: true,
    },
    voterId: {
      type: String,
      required: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    dob: {
      type: String,
      required: true,
      trim: true,
    },
    photo: {
      type: String,
      required: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
    },
    customFields: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    verificationStatus: {
      type: String,
      enum: ["NOT_REQUESTED", "PENDING_APPROVAL", "APPROVED", "REJECTED"],
      default: "NOT_REQUESTED",
    },
    verificationRequestedAt: {
      type: Date,
      default: null,
    },
    verifiedByAdminAt: {
      type: Date,
      default: null,
    },
    hasVoted: {
      type: Boolean,
      default: false,
    },
    votedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
);

voterSchema.index({ electionId: 1, voterId: 1 }, { unique: true });

export default mongoose.model("Voter", voterSchema);
