const express = require("express");
const c = require("../controllers/courseController");
const e = require("../controllers/enrollmentController");
const { protect, authorize } = require("../middleware/auth");

const router = express.Router();

router.get("/", protect, c.getCourses);
router.get("/mine", protect, authorize("teacher"), c.getMyCourses);
router.get("/:id", protect, c.getCourse);
router.post("/", protect, authorize("teacher"), c.createCourse);
router.put("/:id", protect, authorize("teacher", "admin"), c.updateCourse);
router.delete("/:id", protect, authorize("teacher", "admin"), c.deleteCourse);

router.post("/:id/materials", protect, authorize("teacher", "admin"), c.addMaterial);
router.delete("/:id/materials/:materialId", protect, authorize("teacher", "admin"), c.removeMaterial);

router.post("/:courseId/enroll", protect, authorize("student"), e.enroll);
router.get("/:courseId/students", protect, authorize("teacher", "admin"), e.courseStudents);

module.exports = router;