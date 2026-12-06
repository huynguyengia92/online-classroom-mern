import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../AuthContext";
import AuthDecor from "./AuthDecor";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "student" });
  const [error, setError] = useState("");

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const user = await register(form);
      navigate(`/${user.role}`);
    } catch (err) {
      setError(err.response?.data?.message || "Không kết nối được server");
    }
  };

  return (
    <div className="auth-page">
      <AuthDecor />
      <div className="auth-card">
        <div className="brand">🎓 Online Classroom</div>
        <h2>Đăng ký</h2>
        <form onSubmit={handleSubmit}>
          <label className="label" htmlFor="name">Họ tên*</label>
          <input id="name" className="input" name="name" placeholder="Nhập họ tên" onChange={change} />
          <label className="label" htmlFor="email">Email*</label>
          <input id="email" className="input" name="email" placeholder="Nhập địa chỉ email" onChange={change} />
          <label className="label" htmlFor="password">Mật khẩu*</label>
          <input
            id="password"
            className="input"
            name="password"
            type="password"
            placeholder="Từ 6 ký tự"
            onChange={change}
          />
          <label className="label" htmlFor="role">Bạn là*</label>
          <select id="role" className="input" name="role" value={form.role} onChange={change}>
            <option value="student">Sinh viên</option>
            <option value="teacher">Giảng viên</option>
          </select>
          {error && <p className="error">{error}</p>}
          <button className="btn btn-primary btn-block" type="submit">
            Đăng ký
          </button>
        </form>
        <p className="auth-footer">
          Đã có tài khoản? <Link to="/login">Đăng nhập</Link>
        </p>
      </div>
    </div>
  );
}