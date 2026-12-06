const express = require("express");
const a = require("../controllers/adminController");
const { protect, authorize } = require("../middleware/auth");

const router = express.Router();

// Mọi người dùng đã đăng nhập đều xem được danh mục
router.get("/categories", protect, a.getCategories);

// Phần còn lại chỉ admin
router.get("/users", protect, authorize("admin"), a.getUsers);
router.put("/users/:id/toggle", protect, authorize("admin"), a.toggleUser);
router.post("/categories", protect, authorize("admin"), a.createCategory);
router.put("/categories/:id", protect, authorize("admin"), a.updateCategory);
router.delete("/categories/:id", protect, authorize("admin"), a.deleteCategory);

module.exports = router;