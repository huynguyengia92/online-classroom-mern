import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import { useAuth } from "../AuthContext";

const roleLabel = { admin: "Quản trị viên", teacher: "Giảng viên", student: "Sinh viên" };

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [courses, setCourses] = useState([]);
  const [newCat, setNewCat] = useState("");
  const [message, setMessage] = useState("");

  const loadAll = async () => {
    try {
      const [u, c, co] = await Promise.all([
        api.get("/admin/users"),
        api.get("/admin/categories"),
        api.get("/courses"),
      ]);
      setUsers(u.data);
      setCategories(c.data);
      setCourses(co.data);
    } catch (err) {
      setMessage(err.response?.data?.message || "Không tải được dữ liệu");
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const toggleUser = async (id) => {
    try {
      const { data } = await api.put(`/admin/users/${id}/toggle`);
      setMessage(data.message);
      loadAll();
    } catch (err) {
      setMessage(err.response?.data?.message || "Có lỗi xảy ra");
    }
  };

  const addCategory = async (e) => {
    e.preventDefault();
    if (!newCat.trim()) return setMessage("Vui lòng nhập tên danh mục");
    try {
      await api.post("/admin/categories", { name: newCat });
      setNewCat("");
      setMessage("Đã thêm danh mục");
      loadAll();
    } catch (err) {
      setMessage(err.response?.data?.message || "Có lỗi xảy ra");
    }
  };

  const editCategory = async (cat) => {
    const name = window.prompt("Tên danh mục mới:", cat.name);
    if (!name || !name.trim()) return;
    try {
      await api.put(`/admin/categories/${cat._id}`, { name });
      setMessage("Đã cập nhật danh mục");
      loadAll();
    } catch (err) {
      setMessage(err.response?.data?.message || "Có lỗi xảy ra");
    }
  };

  const deleteCategory = async (cat) => {
    if (!window.confirm(`Xóa danh mục "${cat.name}"?`)) return;
    try {
      await api.delete(`/admin/categories/${cat._id}`);
      setMessage("Đã xóa danh mục");
      loadAll();
    } catch (err) {
      setMessage(err.response?.data?.message || "Có lỗi xảy ra");
    }
  };

  const deleteCourse = async (course) => {
    if (!window.confirm(`Xóa khóa học "${course.title}"? Bài tập và ghi danh cũng bị xóa.`)) return;
    try {
      await api.delete(`/courses/${course._id}`);
      setMessage("Đã xóa khóa học");
      loadAll();
    } catch (err) {
      setMessage(err.response?.data?.message || "Có lỗi xảy ra");
    }
  };

  return (
    <div>
      <div className="topbar">
        <div className="topbar-title">🎓 Online Classroom</div>
        <div className="topbar-user">
          <span>{user.name}</span>
          <span className="role-badge">Quản trị viên</span>
          <button
            className="btn btn-outline btn-small"
            onClick={() => {
              logout();
              navigate("/login");
            }}
          >
            Đăng xuất
          </button>
        </div>
      </div>

      <div className="container">
        {message && <div className="alert">{message}</div>}

        <div className="card">
          <h3>Quản lý người dùng ({users.length})</h3>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Họ tên</th>
                  <th>Email</th>
                  <th>Vai trò</th>
                  <th>Trạng thái</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id}>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td>{roleLabel[u.role]}</td>
                    <td>
                      {u.isActive ? (
                        <span className="score-ok">Hoạt động</span>
                      ) : (
                        <span className="status-locked">Đã khóa</span>
                      )}
                    </td>
                    <td>
                      {u.role !== "admin" && (
                        <button
                          className={u.isActive ? "btn btn-danger btn-small" : "btn btn-primary btn-small"}
                          onClick={() => toggleUser(u._id)}
                        >
                          {u.isActive ? "Khóa" : "Mở khóa"}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <h3>Quản lý khóa học toàn hệ thống ({courses.length})</h3>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Tên khóa học</th>
                  <th>Danh mục</th>
                  <th>Giảng viên</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {courses.length === 0 && (
                  <tr>
                    <td colSpan="4">Chưa có khóa học nào</td>
                  </tr>
                )}
                {courses.map((c) => (
                  <tr key={c._id}>
                    <td>{c.title}</td>
                    <td>{c.category}</td>
                    <td>{c.teacher?.name}</td>
                    <td>
                      <button className="btn btn-danger btn-small" onClick={() => deleteCourse(c)}>
                        Xóa
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <h3>Danh mục khóa học ({categories.length})</h3>
          <form onSubmit={addCategory} className="row">
            <input
              className="input"
              placeholder="Tên danh mục mới"
              value={newCat}
              onChange={(e) => setNewCat(e.target.value)}
            />
            <button className="btn btn-primary btn-small" type="submit">Thêm</button>
          </form>
          <ul className="list" style={{ marginTop: 14 }}>
            {categories.length === 0 && <li>Chưa có danh mục</li>}
            {categories.map((c) => (
              <li key={c._id} style={{ marginBottom: 8 }}>
                <b>{c.name}</b>{" "}
                <button className="btn btn-outline btn-small" onClick={() => editCategory(c)}>Sửa</button>{" "}
                <button className="btn btn-danger btn-small" onClick={() => deleteCategory(c)}>Xóa</button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}