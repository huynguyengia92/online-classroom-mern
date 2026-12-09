const mongoose = require("mongoose");

const assignmentSchema = new mongoose.Schema(
  {
    course: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
    title: { type: String, required: true },
    description: { type: String, default: "" },
    dueDate: Date,
    submissions: [
      {
        student: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        text: String,
        fileUrl: String,
        score: Number,
        feedback: { type: String, default: "" },
        submittedAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Assignment", assignmentSchema);