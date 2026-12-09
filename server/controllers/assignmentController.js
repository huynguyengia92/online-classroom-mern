const Assignment = require("../models/Assignment");
const Course = require("../models/Course");
const Enrollment = require("../models/Enrollment");

const isOwnerOrAdmin = (course, user) =>
  user.role === "admin" || course.teacher.toString() === user._id.toString();

// Teacher tạo bài tập cho khóa học của mình
exports.createAssignment = async (req, res) => {
  try {
    const { courseId, title, description, dueDate } = req.body;
    if (!courseId || !title) {
      return res.status(400).json({ message: "Thiếu khóa học hoặc tiêu đề" });
    }
    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ message: "Không tìm thấy khóa học" });
    if (!isOwnerOrAdmin(course, req.user)) {
      return res.status(403).json({ message: "Không có quyền" });
    }
    const assignment = await Assignment.create({ course: courseId, title, description, dueDate });
    res.status(201).json(assignment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Xem bài tập của khóa học
// Student: phải ghi danh, chỉ thấy bài nộp của mình. Teacher: chỉ khóa của mình.
exports.getByCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.courseId);
    if (!course) return res.status(404).json({ message: "Không tìm thấy khóa học" });

    if (req.user.role === "student") {
      const enrolled = await Enrollment.findOne({ student: req.user._id, course: course._id });
      if (!enrolled) return res.status(403).json({ message: "Bạn chưa ghi danh khóa học này" });
    } else if (!isOwnerOrAdmin(course, req.user)) {
      return res.status(403).json({ message: "Không có quyền" });
    }

    const assignments = await Assignment.find({ course: course._id })
      .populate("submissions.student", "name email")
      .lean();

    if (req.user.role === "student") {
      const myId = req.user._id.toString();
      assignments.forEach((a) => {
        a.submissions = a.submissions.filter(
          (s) => s.student && s.student._id.toString() === myId
        );
      });
    }
    res.json(assignments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Student nộp bài (text hoặc file)
exports.submit = async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) return res.status(404).json({ message: "Không tìm thấy bài tập" });

    const enrolled = await Enrollment.findOne({
      student: req.user._id,
      course: assignment.course,
    });
    if (!enrolled) return res.status(403).json({ message: "Bạn chưa ghi danh khóa học này" });

    const { text, fileUrl } = req.body;
    if (!text && !fileUrl) {
      return res.status(400).json({ message: "Vui lòng nhập nội dung hoặc đính kèm file" });
    }

    const existing = assignment.submissions.find(
      (s) => s.student.toString() === req.user._id.toString()
    );
    if (existing) {
      existing.text = text;
      existing.fileUrl = fileUrl;
      existing.submittedAt = new Date();
    } else {
      assignment.submissions.push({ student: req.user._id, text, fileUrl });
    }
    await assignment.save();
    res.status(201).json({ message: "Nộp bài thành công" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Teacher chấm điểm và nhận xét
exports.grade = async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) return res.status(404).json({ message: "Không tìm thấy bài tập" });
    const course = await Course.findById(assignment.course);
    if (!course || !isOwnerOrAdmin(course, req.user)) {
      return res.status(403).json({ message: "Không có quyền" });
    }
    const submission = assignment.submissions.id(req.params.submissionId);
    if (!submission) return res.status(404).json({ message: "Không tìm thấy bài nộp" });

    const score = Number(req.body.score);
    if (
      req.body.score === "" ||
      req.body.score === undefined ||
      Number.isNaN(score) ||
      score < 0 ||
      score > 10
    ) {
      return res.status(400).json({ message: "Điểm phải từ 0 đến 10" });
    }
    submission.score = score;
    submission.feedback = String(req.body.feedback || "").trim();
    await assignment.save();
    res.json({ message: "Đã chấm điểm", score, feedback: submission.feedback });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
// Teacher xóa bài tập
exports.deleteAssignment = async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) return res.status(404).json({ message: "Không tìm thấy bài tập" });
    const course = await Course.findById(assignment.course);
    if (!course || !isOwnerOrAdmin(course, req.user)) {
      return res.status(403).json({ message: "Không có quyền" });
    }
    await assignment.deleteOne();
    res.json({ message: "Đã xóa bài tập" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};