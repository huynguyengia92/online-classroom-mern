const express = require("express");
const a = require("../controllers/assignmentController");
const { protect, authorize } = require("../middleware/auth");

const router = express.Router();

router.post("/", protect, authorize("teacher", "admin"), a.createAssignment);
router.get("/course/:courseId", protect, a.getByCourse);
router.post("/:id/submit", protect, authorize("student"), a.submit);
router.put(
  "/:id/submissions/:submissionId/grade",
  protect,
  authorize("teacher", "admin"),
  a.grade
);
router.delete("/:id", protect, authorize("teacher", "admin"), a.deleteAssignment);

module.exports = router;