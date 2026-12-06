const User = require("../models/User");
const Category = require("../models/Category");

// Danh sách người dùng
exports.getUsers = async (req, res) => {
  try {
    res.json(await User.find().select("-password").sort({ createdAt: -1 }));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Khóa / mở khóa tài khoản
exports.toggleUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "Không tìm thấy người dùng" });
    if (user.role === "admin") {
      return res.status(400).json({ message: "Không thể khóa tài khoản admin" });
    }
    user.isActive = !user.isActive;
    await user.save();
    res.json({ message: user.isActive ? "Đã mở khóa" : "Đã khóa", isActive: user.isActive });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Danh mục khóa học
exports.getCategories = async (req, res) => {
  try {
    res.json(await Category.find().sort({ name: 1 }));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createCategory = async (req, res) => {
  try {
    if (!req.body.name) return res.status(400).json({ message: "Thiếu tên danh mục" });
    res.status(201).json(await Category.create({ name: req.body.name }));
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ message: "Danh mục đã tồn tại" });
    res.status(500).json({ message: err.message });
  }
};

exports.updateCategory = async (req, res) => {
  try {
    const cat = await Category.findByIdAndUpdate(
      req.params.id,
      { name: req.body.name },
      { new: true, runValidators: true }
    );
    if (!cat) return res.status(404).json({ message: "Không tìm thấy danh mục" });
    res.json(cat);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteCategory = async (req, res) => {
  try {
    const cat = await Category.findByIdAndDelete(req.params.id);
    if (!cat) return res.status(404).json({ message: "Không tìm thấy danh mục" });
    res.json({ message: "Đã xóa danh mục" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};