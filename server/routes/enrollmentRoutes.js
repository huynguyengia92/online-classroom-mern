const express = require("express");
const { myEnrollments } = require("../controllers/enrollmentController");
const { protect, authorize } = require("../middleware/auth");

const router = express.Router();
router.get("/mine", protect, authorize("student"), myEnrollments);
module.exports = router;