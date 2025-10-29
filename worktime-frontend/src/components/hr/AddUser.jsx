import { useState } from "react";
import api from "../../services/api";

export default function AddUser() {
  const [formData, setFormData] = useState({
    name: "",
    username: "",
    password: "",
    role: "employee",
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const res = await api.post("/auth/register", formData);
      setMessage(res.data.message || "کاربر با موفقیت اضافه شد ✅");
      setFormData({ name: "", username: "", password: "", role: "employee" });
    } catch (err) {
      const msg =
        err.response?.data?.message || "خطایی در ثبت کاربر رخ داده است ❌";
      setMessage(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={container}>
      <h2>➕ افزودن کاربر جدید</h2>
      <form onSubmit={handleSubmit} style={form}>
        <div style={field}>
          <label>نام کامل:</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            style={input}
          />
        </div>

        <div style={field}>
          <label>نام کاربری:</label>
          <input
            type="text"
            name="username"
            value={formData.username}
            onChange={handleChange}
            required
            style={input}
          />
        </div>

        <div style={field}>
          <label>رمز عبور:</label>
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            required
            style={input}
          />
        </div>

        <div style={field}>
          <label>نقش:</label>
          <select
            name="role"
            value={formData.role}
            onChange={handleChange}
            style={input}
          >
            <option value="employee">کارمند</option>
            <option value="admin">ادمین</option>
          </select>
        </div>

        <button type="submit" style={button} disabled={loading}>
          {loading ? "در حال ثبت..." : "ثبت کاربر"}
        </button>
      </form>

      {message && (
        <p
          style={{
            marginTop: "15px",
            color: message.includes("❌") ? "red" : "#22c55e",
          }}
        >
          {message}
        </p>
      )}
    </div>
  );
}

const container = {
  maxWidth: "400px",
  margin: "auto",
  background: "#1e293b",
  padding: "20px",
  borderRadius: "10px",
  boxShadow: "0 0 10px rgba(0,0,0,0.3)",
};

const form = {
  display: "flex",
  flexDirection: "column",
  gap: "15px",
};

const field = {
  display: "flex",
  flexDirection: "column",
  gap: "5px",
};

const input = {
  padding: "8px 10px",
  borderRadius: "5px",
  border: "1px solid #475569",
  background: "#0f172a",
  color: "#fff",
};

const button = {
  background: "#3b82f6",
  color: "#fff",
  padding: "10px",
  border: "none",
  borderRadius: "5px",
  cursor: "pointer",
  transition: "0.3s",
};
