const Course = require("../models/Course");
const Enrollment = require("../models/Enrollment");
const Assignment = require("../models/Assignment");

// Chỉ chủ khóa học hoặc admin mới được sửa/xóa
const canManage = (course, user) =>
  user.role === "admin" || course.teacher.toString() === user._id.toString();

// Teacher tạo khóa học
exports.createCourse = async (req, res) => {
  try {
    const { title, description, category } = req.body;
    if (!title) return res.status(400).json({ message: "Thiếu tên khóa học" });
    const course = await Course.create({ title, description, category, teacher: req.user._id });
    res.status(201).json(course);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Xem danh sách khóa học (có tìm kiếm ?keyword=...)
exports.getCourses = async (req, res) => {
  try {
    const filter = {};
    if (req.query.keyword) filter.title = { $regex: req.query.keyword, $options: "i" };
    const courses = await Course.find(filter).populate("teacher", "name email");
    res.json(courses);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Khóa học của giảng viên đang đăng nhập
exports.getMyCourses = async (req, res) => {
  try {
    res.json(await Course.find({ teacher: req.user._id }));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id).populate("teacher", "name email");
    if (!course) return res.status(404).json({ message: "Không tìm thấy khóa học" });
    res.json(course);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: "Không tìm thấy khóa học" });
    if (!canManage(course, req.user)) return res.status(403).json({ message: "Không có quyền" });
    const { title, description, category } = req.body;
    if (title) course.title = title;
    if (description !== undefined) course.description = description;
    if (category) course.category = category;
    await course.save();
    res.json(course);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: "Không tìm thấy khóa học" });
    if (!canManage(course, req.user)) return res.status(403).json({ message: "Không có quyền" });
    await Enrollment.deleteMany({ course: course._id });
    await Assignment.deleteMany({ course: course._id });
    await course.deleteOne();
    res.json({ message: "Đã xóa khóa học" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Teacher đăng tài liệu vào khóa học
exports.addMaterial = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: "Không tìm thấy khóa học" });
    if (!canManage(course, req.user)) return res.status(403).json({ message: "Không có quyền" });
    const { title, type, content } = req.body;
    if (!title || !content) return res.status(400).json({ message: "Thiếu tiêu đề hoặc nội dung" });
    course.materials.push({ title, type, content });
    await course.save();
    res.status(201).json(course);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Teacher xóa tài liệu khỏi khóa học
exports.removeMaterial = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: "Không tìm thấy khóa học" });
    if (!canManage(course, req.user)) return res.status(403).json({ message: "Không có quyền" });
    if (!course.materials.id(req.params.materialId)) {
      return res.status(404).json({ message: "Không tìm thấy tài liệu" });
    }
    course.materials.pull({ _id: req.params.materialId });
    await course.save();
    res.json(course);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};