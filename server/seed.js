require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");
const Course = require("./models/Course");
const Category = require("./models/Category");

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  const password = await bcrypt.hash("123456", 10);

  const accounts = [
    { name: "Quản trị viên", email: "admin@test.com", role: "admin" },
    { name: "Giảng viên Demo", email: "gv1@test.com", role: "teacher" },
    { name: "Sinh viên Demo", email: "sv1@test.com", role: "student" },
  ];

  const users = {};
  for (const a of accounts) {
    let user = await User.findOne({ email: a.email });
    if (!user) user = await User.create({ ...a, password });
    users[a.role] = user;
  }

  for (const name of ["CNTT", "Ngoại ngữ", "Kỹ năng mềm"]) {
    if (!(await Category.findOne({ name }))) await Category.create({ name });
  }

  if (!(await Course.findOne({ title: "Lập trình Web" }))) {
    await Course.create({
      title: "Lập trình Web",
      description: "Học MERN stack từ cơ bản",
      category: "CNTT",
      teacher: users.teacher._id,
      materials: [
        { title: "Tài liệu MERN", type: "text", content: "Giới thiệu MongoDB, Express, React, Node.js" },
      ],
    });
  }

  console.log("Đã tạo dữ liệu mẫu. Tài khoản (mật khẩu 123456):");
  console.log("  Admin:     admin@test.com");
  console.log("  Giảng viên: gv1@test.com");
  console.log("  Sinh viên:  sv1@test.com");
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("Lỗi seed:", err.message);
  process.exit(1);
});