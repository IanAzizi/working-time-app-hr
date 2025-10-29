import { useEffect, useState } from "react";
import api from "../../services/api";

export default function ManageUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const fetchUsers = async () => {
    try {
      const res = await api.get("/auth");
      setUsers(res.data);
    } catch (err) {
      console.error(err);
      setMessage("خطا در دریافت کاربران");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("آیا مطمئن هستید که می‌خواهید این کاربر را حذف کنید؟"))
      return;
    try {
      await api.delete(`/auth/${id}`);
      setUsers(users.filter((u) => u._id !== id));
      setMessage("کاربر با موفقیت حذف شد ✅");
    } catch (err) {
      setMessage("خطا در حذف کاربر ❌");
    }
  };

  if (loading) return <p>در حال بارگذاری...</p>;

  return (
    <div style={{ padding: "20px" }}>
      <h2>👥 مدیریت کاربران</h2>
      {message && <p style={{ color: message.includes("❌") ? "red" : "#22c55e" }}>{message}</p>}
      <table style={{ width: "100%", borderCollapse: "collapse", marginTop: "20px" }}>
        <thead style={{ background: "#334155", color: "#fff" }}>
          <tr>
            <th style={th}>نام</th>
            <th style={th}>نام کاربری</th>
            <th style={th}>نقش</th>
            <th style={th}>عملیات</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u._id} style={tr}>
              <td style={td}>{u.name}</td>
              <td style={td}>{u.username}</td>
              <td style={td}>{u.role}</td>
              <td style={td}>
                {/* بعداً می‌توانیم دکمه ویرایش اضافه کنیم */}
                <button onClick={() => handleDelete(u._id)} style={deleteBtn}>
                  حذف
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const th = { padding: "12px", textAlign: "center" };
const td = { padding: "10px", textAlign: "center", color : "#ffff" };
const tr = { borderBottom: "1px solid #475569" };
const deleteBtn = {
  background: "#ef4444",
  color: "#fff",
  padding: "5px 10px",
  border: "none",
  borderRadius: "5px",
  cursor: "pointer",
};
