import { useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";

const roleLabel = {
  student: "Sinh viên",
  teacher: "Giảng viên",
  admin: "Quản trị viên",
};

export default function Dashboard({ title }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div>
      <div className="topbar">
        <div className="topbar-title">🎓 Online Classroom</div>
        <div className="topbar-user">
          <span>{user.name}</span>
          <span className="role-badge">{roleLabel[user.role]}</span>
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
        <div className="card welcome">
          <h2>{title}</h2>
          <p>Xin chào {user.name}, các chức năng của trang này đang được hoàn thiện.</p>
        </div>
      </div>
    </div>
  );
}