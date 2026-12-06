const mongoose = require("mongoose");

const courseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, default: "" },
    category: { type: String, default: "Khác" },
    teacher: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    materials: [
      {
        title: String,
        type: { type: String, enum: ["pdf", "video", "text"], default: "text" },
        content: String, // link hoặc nội dung bài đọc
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Course", courseSchema);