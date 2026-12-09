import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import { useAuth } from "../AuthContext";
import FileUploader from "../components/FileUploader";



function SubmissionRow({ assignmentId, sub, onGraded, setMessage }) {
  const [score, setScore] = useState(sub.score ?? "");
  const [feedback, setFeedback] = useState(sub.feedback || "");

  const handleGrade = async () => {
    if (score === "") return setMessage("Vui lòng nhập điểm trước khi chấm");
    try {
      await api.put(`/assignments/${assignmentId}/submissions/${sub._id}/grade`, {
        score,
        feedback,
      });
      setMessage("Đã chấm điểm");
      onGraded();
    } catch (err) {
      setMessage(err.response?.data?.message || "Có lỗi xảy ra");
    }
  };

  return (
    <div className="sub-card">
      <b>{sub.student?.name || "Sinh viên"}</b>{" "}
      <span className="muted">({sub.student?.email})</span>
      <p style={{ margin: "6px 0" }}>{sub.text || "(không có nội dung)"}</p>
      {sub.fileUrl && (
        <p style={{ margin: "6px 0" }}>
          <a href={sub.fileUrl} target="_blank" rel="noreferrer">Mở file đính kèm</a>
        </p>
      )}
      <textarea
        className="input"
        rows={2}
        placeholder="Nhận xét cho sinh viên (không bắt buộc)"
        value={feedback}
        onChange={(e) => setFeedback(e.target.value)}
      />
      <div className="row">
        <input
          className="input score-input"
          type="number"
          min="0"
          max="10"
          step="0.1"
          placeholder="Điểm 0-10"
          value={score}
          onChange={(e) => setScore(e.target.value)}
        />
        <button className="btn btn-primary btn-small" onClick={handleGrade}>
          Chấm điểm
        </button>
        {sub.score !== undefined && sub.score !== null && (
          <span className="score-ok">Hiện tại: {sub.score}/10</span>
        )}
      </div>
    </div>
  );
}

function AssignmentPanel({ courseId, setMessage }) {
  const [assignments, setAssignments] = useState(null);
  const [form, setForm] = useState({ title: "", description: "", dueDate: "" });

  const load = async () => {
    try {
      const { data } = await api.get(`/assignments/course/${courseId}`);
      setAssignments(data);
    } catch (err) {
      setMessage(err.response?.data?.message || "Không tải được bài tập");
    }
  };

  const toggle = () => {
    if (assignments) setAssignments(null);
    else load();
  };

  const create = async (e) => {
    e.preventDefault();
    if (!form.title) return setMessage("Vui lòng nhập tiêu đề bài tập");
    const body = { courseId, title: form.title, description: form.description };
    if (form.dueDate) body.dueDate = form.dueDate;
    try {
      await api.post("/assignments", body);
      setForm({ title: "", description: "", dueDate: "" });
      setMessage("Đã tạo bài tập");
      load();
    } catch (err) {
      setMessage(err.response?.data?.message || "Có lỗi xảy ra");
    }
  };

  const remove = async (id) => {
    if (!window.confirm("Xóa bài tập này cùng các bài nộp?")) return;
    try {
      await api.delete(`/assignments/${id}`);
      setMessage("Đã xóa bài tập");
      load();
    } catch (err) {
      setMessage(err.response?.data?.message || "Có lỗi xảy ra");
    }
  };

  return (
    <div style={{ marginTop: 12 }}>
      <button className="btn btn-outline btn-small" onClick={toggle}>
        {assignments ? "Ẩn bài tập" : "Quản lý bài tập"}
      </button>

      {assignments && (
        <div style={{ marginTop: 12 }}>
          <form onSubmit={create} className="sub-card">
            <div className="sub-title" style={{ marginTop: 0 }}>Tạo bài tập mới</div>
            <input
              className="input"
              placeholder="Tiêu đề bài tập"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
            <input
              className="input"
              placeholder="Mô tả"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
            <input
              className="input"
              type="date"
              value={form.dueDate}
              onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
            />
            <button className="btn btn-primary btn-small" type="submit">Tạo bài tập</button>
          </form>

          {assignments.length === 0 && <p className="muted">Khóa học chưa có bài tập.</p>}
          {assignments.map((a) => (
            <div className="sub-card" key={a._id}>
              <div className="row" style={{ justifyContent: "space-between" }}>
                <div>
                  <b>{a.title}</b>
                  {a.dueDate && (
                    <span className="muted"> (hạn: {new Date(a.dueDate).toLocaleDateString("vi-VN")})</span>
                  )}
                </div>
                <button className="btn btn-danger btn-small" onClick={() => remove(a._id)}>
                  Xóa bài tập
                </button>
              </div>
              <p className="course-desc">{a.description || "Không có mô tả"}</p>
              <div className="sub-title">Bài nộp ({a.submissions.length})</div>
              {a.submissions.length === 0 && <p className="muted">Chưa có bài nộp.</p>}
              {a.submissions.map((s) => (
                <SubmissionRow
                  key={s._id}
                  assignmentId={a._id}
                  sub={s}
                  onGraded={load}
                  setMessage={setMessage}
                />
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function CourseCard({ course, onEdit, onDelete, onChanged, setMessage }) {
  const [material, setMaterial] = useState({ title: "", type: "pdf", content: "" });
  const [students, setStudents] = useState(null);

  const addMaterial = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/courses/${course._id}/materials`, material);
      setMaterial({ title: "", type: "pdf", content: "" });
      setMessage("Đã thêm tài liệu");
      onChanged();
    } catch (err) {
      setMessage(err.response?.data?.message || "Có lỗi xảy ra");
    }
  };

  const removeMaterial = async (materialId) => {
    if (!window.confirm("Xóa tài liệu này?")) return;
    try {
      await api.delete(`/courses/${course._id}/materials/${materialId}`);
      setMessage("Đã xóa tài liệu");
      onChanged();
    } catch (err) {
      setMessage(err.response?.data?.message || "Có lỗi xảy ra");
    }
  };

  const toggleStudents = async () => {
    if (students) return setStudents(null);
    try {
      const { data } = await api.get(`/courses/${course._id}/students`);
      setStudents(data);
    } catch (err) {
      setMessage(err.response?.data?.message || "Có lỗi xảy ra");
    }
  };

  return (
    <div className="card">
      <h3>
        {course.title}
        {course.category && <span className="tag">{course.category}</span>}
      </h3>
      <p className="course-desc">{course.description || "Chưa có mô tả"}</p>

      <div className="sub-title">Tài liệu ({course.materials.length})</div>
      <ul className="list">
        {course.materials.length === 0 && <li>Chưa có tài liệu</li>}
        {course.materials.map((m) => (
          <li key={m._id}>
            [{m.type}] <b>{m.title}</b>:{" "}
            {/^https?:\/\//.test(m.content) ? (
              <a href={m.content} target="_blank" rel="noreferrer">Mở / tải về</a>
            ) : (
              m.content
            )}{" "}
            <button
              className="btn btn-danger btn-small"
              style={{ marginLeft: 6 }}
              onClick={() => removeMaterial(m._id)}
            >
              Xóa
            </button>
          </li>
        ))}
      </ul>

      <form onSubmit={addMaterial}>
        <input
          className="input"
          placeholder="Tiêu đề tài liệu"
          value={material.title}
          onChange={(e) => setMaterial({ ...material, title: e.target.value })}
        />
        <select
          className="input"
          value={material.type}
          onChange={(e) => setMaterial({ ...material, type: e.target.value })}
        >
          <option value="pdf">PDF / tài liệu</option>
          <option value="video">Video (link)</option>
          <option value="text">Bài đọc</option>
        </select>
        <FileUploader
          label="Tải file tài liệu lên (hoặc nhập link/nội dung ở ô bên dưới)"
          onUploaded={(url, name) =>
            setMaterial((m) => ({ ...m, content: url, title: m.title || name }))
          }
        />
        <input
          className="input"
          placeholder="Link hoặc nội dung bài đọc"
          value={material.content}
          onChange={(e) => setMaterial({ ...material, content: e.target.value })}
        />
        <button className="btn btn-primary btn-small" type="submit">
          Thêm tài liệu
        </button>
      </form>

      <div className="actions">
        <button className="btn btn-outline btn-small" onClick={() => onEdit(course)}>
          Sửa
        </button>
        <button className="btn btn-danger btn-small" onClick={() => onDelete(course._id)}>
          Xóa
        </button>
        <button className="btn btn-outline btn-small" onClick={toggleStudents}>
          {students ? "Ẩn sinh viên" : "Xem sinh viên"}
        </button>
      </div>

      {students && (
        <ul className="list" style={{ marginTop: 12 }}>
          {students.length === 0 && <li>Chưa có sinh viên ghi danh</li>}
          {students.map((s) => (
            <li key={s._id}>
              {s.student?.name} ({s.student?.email})
            </li>
          ))}
        </ul>
      )}

      <AssignmentPanel courseId={course._id} setMessage={setMessage} />
    </div>
  );
}

export default function TeacherDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ title: "", description: "", category: "" });
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");

  const loadCourses = async () => {
    try {
      const { data } = await api.get("/courses/mine");
      setCourses(data);
    } catch (err) {
      setMessage(err.response?.data?.message || "Không tải được khóa học");
    }
  };

  const loadCategories = async () => {
    try {
      const { data } = await api.get("/admin/categories");
      setCategories(data);
    } catch (err) {
      setCategories([]);
    }
  };

  useEffect(() => {
    loadCourses();
    loadCategories();
  }, []);

  const resetForm = () => {
    setForm({ title: "", description: "", category: "" });
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/courses/${editingId}`, form);
        setMessage("Đã cập nhật khóa học");
      } else {
        await api.post("/courses", form);
        setMessage("Đã tạo khóa học");
      }
      resetForm();
      loadCourses();
    } catch (err) {
      setMessage(err.response?.data?.message || "Có lỗi xảy ra");
    }
  };

  const handleEdit = (course) => {
    setEditingId(course._id);
    setForm({
      title: course.title,
      description: course.description || "",
      category: course.category || "",
    });
    window.scrollTo(0, 0);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Xóa khóa học này? Bài tập và danh sách ghi danh cũng bị xóa.")) return;
    try {
      await api.delete(`/courses/${id}`);
      setMessage("Đã xóa khóa học");
      loadCourses();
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
          <span className="role-badge">Giảng viên</span>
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
          <h3>{editingId ? "Sửa khóa học" : "Tạo khóa học mới"}</h3>
          <form onSubmit={handleSubmit}>
            <input
              className="input"
              placeholder="Tên khóa học"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
            <input
              className="input"
              placeholder="Mô tả"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
            <input
              className="input"
              list="category-list"
              placeholder="Danh mục (chọn hoặc gõ)"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            />
            <datalist id="category-list">
              {categories.map((c) => (
                <option key={c._id} value={c.name} />
              ))}
            </datalist>
            <button className="btn btn-primary" type="submit">
              {editingId ? "Lưu thay đổi" : "Tạo khóa học"}
            </button>{" "}
            {editingId && (
              <button className="btn btn-outline" type="button" onClick={resetForm}>
                Hủy
              </button>
            )}
          </form>
        </div>

        <h3 className="section-title">Khóa học của tôi ({courses.length})</h3>
        {courses.length === 0 && <p>Bạn chưa có khóa học nào.</p>}
        {courses.map((c) => (
          <CourseCard
            key={c._id}
            course={c}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onChanged={loadCourses}
            setMessage={setMessage}
          />
        ))}
      </div>
    </div>
  );
}