import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../AuthContext";
import AuthDecor from "./AuthDecor";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const user = await login(email, password);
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
        <h2>Đăng nhập</h2>
        <form onSubmit={handleSubmit}>
          <label className="label" htmlFor="email">Email*</label>
          <input
            id="email"
            className="input"
            placeholder="Nhập địa chỉ email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <label className="label" htmlFor="password">Mật khẩu*</label>
          <input
            id="password"
            className="input"
            type="password"
            placeholder="Nhập mật khẩu"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {error && <p className="error">{error}</p>}
          <button className="btn btn-primary btn-block" type="submit">
            Đăng nhập
          </button>
        </form>
        <p className="auth-footer">
          Chưa có tài khoản? <Link to="/register">Đăng ký miễn phí</Link>
        </p>
      </div>
    </div>
  );
}