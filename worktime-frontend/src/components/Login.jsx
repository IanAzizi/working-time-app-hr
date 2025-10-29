import { useState } from "react";
import api from "../services/api";
import "./Login.css"; // <-- ایمپورت فایل CSS جدید

export default function Login({ setUser, setPage }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post("/auth/login", { username, password });
      const loggedUser = res.data.user;
      localStorage.setItem("token", res.data.token);
      setUser(loggedUser);
      setPage(loggedUser.role === "admin" ? "admin" : "employee");
    } catch (err) {
      setError(
        err.response?.data?.message || "مشکلی در اتصال به سرور رخ داد. لطفا اینترنت خود را بررسی کنید."
      );
    }
  };

  return (
    <div className="login-container">
      {/* عناصر متحرک پس زمینه با کلاس‌های CSS */}
      <div className="bg-glow glow-1"></div>
      <div className="bg-glow glow-2"></div>

      {/* کارت ورود - استفاده از کلاس‌های CSS برای Glassmorphism و انیمیشن‌ها */}
      <div className="login-card">
        <h2 className="card-title">ورود به سیستم </h2>

        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="نام کاربری"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="login-input"
          />
          <input
            type="password"
            placeholder="رمز عبور"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="login-input"
          />
          <button
            type="submit"
            className="login-button"
          >
          ورود به داشبورد
          </button>
        </form>
        {error && <p className="error-message">{error}</p>}
      </div>
    </div>
  );
}