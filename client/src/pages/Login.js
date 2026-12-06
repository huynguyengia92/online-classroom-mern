import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../AuthContext";
import AuthDecor from "./AuthDecor";

const DEMO_PASSWORD = "123456";
const DEMO_ACCOUNTS = [
  { label: "Quản trị viên", email: "admin@test.com" },
  { label: "Giảng viên", email: "gv1@test.com" },
  { label: "Sinh viên", email: "sv1@test.com" },
];

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const doLogin = async (mail, pass) => {
    setError("");
    setLoading(true);
    try {
      const user = await login(mail, pass);
      navigate(`/${user.role}`);
    } catch (err) {
      setError(err.response?.data?.message || "Không kết nối được server");
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    doLogin(email, password);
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
          <button className="btn btn-primary btn-block" type="submit" disabled={loading}>
            Đăng nhập
          </button>
        </form>

        <div className="quick-login">
          <div className="quick-login-title">Đăng nhập nhanh (tài khoản demo)</div>
          <div className="quick-login-buttons">
            {DEMO_ACCOUNTS.map((a) => (
              <button
                key={a.email}
                type="button"
                className="btn btn-outline btn-small"
                disabled={loading}
                onClick={() => doLogin(a.email, DEMO_PASSWORD)}
              >
                {a.label}
              </button>
            ))}
          </div>
        </div>

        <p className="auth-footer">
          Chưa có tài khoản? <Link to="/register">Đăng ký miễn phí</Link>
        </p>
      </div>
    </div>
  );
}