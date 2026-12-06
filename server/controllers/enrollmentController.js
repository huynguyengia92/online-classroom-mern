const Enrollment = require("../models/Enrollment");
const Course = require("../models/Course");

// Student ghi danh
exports.enroll = async (req, res) => {
  try {
    const course = await Course.findById(req.params.courseId);
    if (!course) return res.status(404).json({ message: "Không tìm thấy khóa học" });
    const enrollment = await Enrollment.create({ student: req.user._id, course: course._id });
    res.status(201).json(enrollment);
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ message: "Bạn đã ghi danh khóa học này rồi" });
    res.status(500).json({ message: err.message });
  }
};

// Khóa học mình đã ghi danh
exports.myEnrollments = async (req, res) => {
  try {
    const list = await Enrollment.find({ student: req.user._id }).populate({
      path: "course",
      populate: { path: "teacher", select: "name" },
    });
    res.json(list);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Teacher xem danh sách sinh viên của khóa học mình
exports.courseStudents = async (req, res) => {
  try {
    const course = await Course.findById(req.params.courseId);
    if (!course) return res.status(404).json({ message: "Không tìm thấy khóa học" });
    if (req.user.role !== "admin" && course.teacher.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Không có quyền" });
    }
    const list = await Enrollment.find({ course: course._id }).populate("student", "name email");
    res.json(list);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};