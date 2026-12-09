import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import { useAuth } from "../AuthContext";
import FileUploader from "../components/FileUploader";

function hasScore(sub) {
  return sub && sub.score !== undefined && sub.score !== null;
}

function AssignmentItem({ assignment, onSubmitted, setMessage }) {
  const mySub = assignment.submissions[0];
  const [text, setText] = useState(mySub?.text || "");
  const [fileUrl, setFileUrl] = useState(mySub?.fileUrl || "");
  const graded = hasScore(mySub);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/assignments/${assignment._id}/submit`, { text, fileUrl });
      setMessage("Nộp bài thành công");
      onSubmitted();
    } catch (err) {
      setMessage(err.response?.data?.message || "Có lỗi xảy ra");
    }
  };

  return (
    <div className="sub-card">
      <b>{assignment.title}</b>
      {assignment.dueDate && (
        <span className="muted"> (hạn: {new Date(assignment.dueDate).toLocaleDateString("vi-VN")})</span>
      )}
      <p className="course-desc">{assignment.description || "Không có mô tả"}</p>

      <div>
        {!mySub && <span className="score-wait">Chưa nộp</span>}
        {mySub && !graded && <span className="score-wait">Đã nộp, chờ chấm điểm</span>}
        {graded && <span className="score-ok">Điểm: {mySub.score}/10</span>}
      </div>
      {graded && mySub.feedback && (
        <p className="feedback">Nhận xét của giảng viên: {mySub.feedback}</p>
      )}

      <form onSubmit={handleSubmit} style={{ marginTop: 10 }}>
        <textarea
          className="input"
          rows={3}
          placeholder="Nội dung bài làm"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <FileUploader
          label="Đính kèm file bài làm (tải xong nhớ bấm Nộp bài)"
          onUploaded={(url) => setFileUrl(url)}
        />
        {fileUrl && (
          <p className="muted">
            File đính kèm:{" "}
            <a href={fileUrl} target="_blank" rel="noreferrer">Xem file</a>
          </p>
        )}
        <button className="btn btn-primary btn-small" type="submit">
          {mySub ? "Nộp lại" : "Nộp bài"}
        </button>
      </form>
    </div>
  );
}

function MyCourseCard({ course, setMessage }) {
  const [assignments, setAssignments] = useState([]);
  const [view, setView] = useState("");
  const materials = course.materials || [];

  const loadAssignments = async () => {
    try {
      const { data } = await api.get(`/assignments/course/${course._id}`);
      setAssignments(data);
    } catch (err) {
      setMessage(err.response?.data?.message || "Không tải được bài tập");
    }
  };

  useEffect(() => {
    loadAssignments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleView = (name) => setView(view === name ? "" : name);

  const total = assignments.length;
  const submitted = assignments.filter((a) => a.submissions.length > 0).length;
  const gradedList = assignments.filter((a) => hasScore(a.submissions[0]));
  const average =
    gradedList.length > 0
      ? (gradedList.reduce((sum, a) => sum + a.submissions[0].score, 0) / gradedList.length).toFixed(1)
      : null;
  const percent = total > 0 ? Math.round((submitted / total) * 100) : 0;

  return (
    <div className="card">
      <h3>
        {course.title}
        {course.category && <span className="tag">{course.category}</span>}
      </h3>
      <p className="course-desc">
        {course.description || "Chưa có mô tả"}
        {course.teacher?.name && <> · Giảng viên: {course.teacher.name}</>}
      </p>

      <div className="progress-box">
        <div className="progress-head">
          <span>Tiến độ bài tập: {submitted}/{total} bài đã nộp</span>
          <span>{percent}%</span>
        </div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${percent}%` }} />
        </div>
        <div className="muted">
          {total === 0
            ? "Khóa học chưa có bài tập"
            : average !== null
            ? `Điểm trung bình: ${average}/10 (${gradedList.length} bài đã chấm)`
            : "Chưa có bài nào được chấm"}
        </div>
      </div>

      <div className="sub-title">Tài liệu ({materials.length})</div>
      <ul className="list">
        {materials.length === 0 && <li>Chưa có tài liệu</li>}
        {materials.map((m) => (
          <li key={m._id}>
            [{m.type}] <b>{m.title}</b>:{" "}
            {/^https?:\/\//.test(m.content) ? (
              <a href={m.content} target="_blank" rel="noreferrer">
                Mở / tải về
              </a>
            ) : (
              m.content
            )}
          </li>
        ))}
      </ul>

      <div className="actions" style={{ marginTop: 0 }}>
        <button className="btn btn-outline btn-small" onClick={() => toggleView("assignments")}>
          {view === "assignments" ? "Ẩn bài tập" : "Xem bài tập"}
        </button>
        <button className="btn btn-outline btn-small" onClick={() => toggleView("grades")}>
          {view === "grades" ? "Ẩn bảng điểm" : "Bảng điểm"}
        </button>
      </div>

      {view === "assignments" && (
        <div style={{ marginTop: 14 }}>
          {assignments.length === 0 && <p className="muted">Khóa học chưa có bài tập.</p>}
          {assignments.map((a) => (
            <AssignmentItem
              key={a._id}
              assignment={a}
              onSubmitted={loadAssignments}
              setMessage={setMessage}
            />
          ))}
        </div>
      )}

      {view === "grades" && (
        <div className="table-wrap" style={{ marginTop: 14 }}>
          <table className="table">
            <thead>
              <tr>
                <th>Bài tập</th>
                <th>Hạn nộp</th>
                <th>Trạng thái</th>
                <th>Điểm</th>
                <th>Nhận xét</th>
              </tr>
            </thead>
            <tbody>
              {assignments.length === 0 && (
                <tr>
                  <td colSpan="5">Khóa học chưa có bài tập</td>
                </tr>
              )}
              {assignments.map((a) => {
                const s = a.submissions[0];
                return (
                  <tr key={a._id}>
                    <td>{a.title}</td>
                    <td>{a.dueDate ? new Date(a.dueDate).toLocaleDateString("vi-VN") : "-"}</td>
                    <td>{!s ? "Chưa nộp" : hasScore(s) ? "Đã chấm" : "Chờ chấm"}</td>
                    <td>{hasScore(s) ? `${s.score}/10` : "-"}</td>
                    <td>{s?.feedback || "-"}</td>
                  </tr>
                );
              })}
              {average !== null && (
                <tr>
                  <td colSpan="3"><b>Điểm trung bình</b></td>
                  <td colSpan="2"><b>{average}/10</b></td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default function StudentDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [keyword, setKeyword] = useState("");
  const [message, setMessage] = useState("");

  const loadAll = async () => {
    try {
      const [c, e] = await Promise.all([api.get("/courses"), api.get("/enrollments/mine")]);
      setCourses(c.data);
      setEnrollments(e.data.filter((x) => x.course));
    } catch (err) {
      setMessage(err.response?.data?.message || "Không tải được dữ liệu");
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const enrolledIds = enrollments.map((x) => x.course._id);
  const openCourses = courses.filter(
    (c) =>
      !enrolledIds.includes(c._id) &&
      c.title.toLowerCase().includes(keyword.toLowerCase())
  );

  const handleEnroll = async (id) => {
    try {
      await api.post(`/courses/${id}/enroll`);
      setMessage("Ghi danh thành công");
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
          <span className="role-badge">Sinh viên</span>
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

        <h3 className="section-title" style={{ marginTop: 0 }}>
          Khóa học của tôi ({enrollments.length})
        </h3>
        {enrollments.length === 0 && <p>Bạn chưa ghi danh khóa học nào.</p>}
        {enrollments.map((x) => (
          <MyCourseCard key={x._id} course={x.course} setMessage={setMessage} />
        ))}

        <h3 className="section-title">Khóa học đang mở</h3>
        <input
          className="input"
          placeholder="Tìm khóa học theo tên..."
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
        />
        {openCourses.length === 0 && <p>Không có khóa học nào để ghi danh.</p>}
        {openCourses.map((c) => (
          <div className="card" key={c._id}>
            <h3>
              {c.title}
              {c.category && <span className="tag">{c.category}</span>}
            </h3>
            <p className="course-desc">
              {c.description || "Chưa có mô tả"}
              {c.teacher?.name && <> · Giảng viên: {c.teacher.name}</>}
            </p>
            <button className="btn btn-primary btn-small" onClick={() => handleEnroll(c._id)}>
              Ghi danh
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}