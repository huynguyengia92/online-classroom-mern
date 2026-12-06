const express = require("express");
const upload = require("../middleware/upload");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.post("/", protect, (req, res) => {
  upload.single("file")(req, res, (err) => {
    if (err) {
      const message = err.code === "LIMIT_FILE_SIZE" ? "File quá lớn (tối đa 10MB)" : err.message;
      return res.status(400).json({ message });
    }
    if (!req.file) return res.status(400).json({ message: "Chưa chọn file" });
    res.status(201).json({ url: `/uploads/${req.file.filename}`, name: req.file.originalname });
  });
});

module.exports = router;