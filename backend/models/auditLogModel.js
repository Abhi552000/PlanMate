import mongoose from "mongoose";

const auditLogSchema = new mongoose.Schema(
  {
    organization: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "organization",
      required: true,
      index: true,
    },
    actor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },
    action: {
      type: String,
      required: true,
      trim: true,
    },
    targetType: {
      type: String,
      enum: ["role", "member", "settings", "organization", "ticket", "comment", "worklog", "sprint", "board"],
      default: "member",
    },
    targetName: {
      type: String,
      default: "",
    },
    details: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

auditLogSchema.index({ organization: 1, createdAt: -1 });

const auditLogModel =
  mongoose.models.auditLog || mongoose.model("auditLog", auditLogSchema);

export default auditLogModel;
