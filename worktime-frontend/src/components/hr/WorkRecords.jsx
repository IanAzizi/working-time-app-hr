// components/WorkRecordPanel.jsx
import { useEffect, useState } from "react";
import api from "../../services/api";
import { Calendar } from "react-modern-calendar-datepicker";
import "react-modern-calendar-datepicker/lib/DatePicker.css";
import moment from "jalali-moment"; // فقط این خط اضافه شد

function AddDays({ userId, onAdded, disabled = false }) {
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [loading, setLoading] = useState(false);

  if (disabled || !userId) {
    return (
      <div style={{ marginBottom: "20px", color: "#94a3b8", textAlign: "center" }}>
        لطفاً ابتدا یک کاربر را انتخاب کنید.
      </div>
    );
  }

  const toGregorian = (jDate) => {
    if (!jDate) return null;
    const { year, month, day } = jDate;
    return moment(`${year}/${month}/${day}`, "jYYYY/jM/jD").format("YYYY-MM-DD");
  };

  const handleAdd = async () => {
    if (!startDate || !endDate) return alert("تاریخ شروع و پایان را انتخاب کنید.");

    const start = toGregorian(startDate);
    const end = toGregorian(endDate);
    if (new Date(start) > new Date(end)) return alert("تاریخ شروع نمی‌تواند بعد از پایان باشد.");

    const dates = [];
    let current = moment(start);

    while (current.isSameOrBefore(end, "day")) {
      const dayOfWeek = current.day(); // 0=یکشنبه, 5=جمعه
      let startTime = "09:00";
      let endTime = "17:00";
      let isHoliday = false;

      if (dayOfWeek === 5) {
        isHoliday = true;
        startTime = null;
        endTime = null;
      } else if (dayOfWeek === 4) {
        endTime = "13:00";
      }

      dates.push({
        userId,
        date: current.format("YYYY-MM-DD"),
        startTime,
        endTime,
        leave: false,
        overtime: 0,
        undertime: 0,
        note: "",
        isHoliday,
      });

      current = current.add(1, "day");
    }

    setLoading(true);
    try {
      await Promise.all(dates.map((d) => api.post("/workrecords", d)));
      alert("روزها اضافه شدند!");
      onAdded();
      setStartDate(null);
      setEndDate(null);
    } catch (err) {
      console.error(err);
      alert("خطا در افزودن");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ marginBottom: "20px", display: "flex", gap: "12px", flexWrap: "wrap", alignItems: "center" }}>
      <Calendar value={startDate} onChange={setStartDate} locale="fa" shouldHighlightWeekends />
      <Calendar value={endDate} onChange={setEndDate} locale="fa" shouldHighlightWeekends />
      <button
        onClick={handleAdd}
        disabled={loading}
        style={{
          padding: "10px 18px",
          background: loading ? "#64748b" : "#6a5acd",
          color: "#fff",
          border: "none",
          borderRadius: "8px",
          cursor: loading ? "not-allowed" : "pointer",
          fontWeight: "bold",
        }}
      >
        {loading ? "در حال افزودن..." : "افزودن روزها"}
      </button>
    </div>
  );
}

export default function WorkRecordPanel() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/auth").then(res => setUsers(res.data || [])).catch(() => setError("خطا در دریافت کاربران"));
  }, []);

  const fetchRecords = async (userId) => {
    setLoading(true);
    try {
      const res = await api.get(`/workrecords/${userId}`);
      setRecords(res.data || []);
    } catch {
      setError("خطا در دریافت رکوردها");
    } finally {
      setLoading(false);
    }
  };

  const handleSelectUser = (user) => {
    setSelectedUser(user);
    fetchRecords(user._id);
  };

  const handleUpdateRecord = async (id, field, value) => {
    try {
      const rec = records.find(r => r._id === id);
      const updated = { ...rec, [field]: value };
      const { _id, __v, ...clean } = updated;
      await api.put(`/workrecords/${id}`, clean);
      setRecords(prev => prev.map(r => r._id === id ? { ...r, [field]: value } : r));
    } catch {
      setError("خطا در ذخیره");
    }
  };

  const filteredUsers = users.filter(u => u.name.toLowerCase().includes(search.toLowerCase()));

  const formatJalali = (iso) => {
    return moment(iso).format("jYYYY/jMM/jDD");
  };

  return (
    <div style={{ display: "flex", padding: "20px", fontFamily: "Tahoma, sans-serif", background: "#0f172a", color: "#fff" }}>
      <div style={{ width: "280px", marginRight: "24px", background: "#1e293b", padding: "16px", borderRadius: "12px" }}>
        <h3 style={{ margin: "0 0 16px", color: "#e2e8f0" }}>کاربران</h3>
        <input placeholder="جستجو..." value={search} onChange={e => setSearch(e.target.value)} style={searchStyle} />
        <ul style={{ listStyle: "none", padding: 0, margin: 0, maxHeight: "calc(100vh - 200px)", overflowY: "auto" }}>
          {filteredUsers.map(u => (
            <li key={u._id} style={{ marginBottom: "8px" }}>
              <button
                style={{ ...userBtn, background: selectedUser?._id === u._id ? "#6a5acd" : "#334155" }}
                onClick={() => handleSelectUser(u)}
              >
                {u.name} <span style={{ fontSize: "11px", opacity: 0.7 }}>({u.role})</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div style={{ flex: 1, background: "#1e293b", padding: "20px", borderRadius: "12px" }}>
        {selectedUser ? (
          <>
            <h3 style={{ margin: "0 0 20px", color: "#e2e8f0" }}>کارکردهای {selectedUser.name}</h3>
            <AddDays userId={selectedUser._id} onAdded={() => fetchRecords(selectedUser._id)} />
            {loading ? (
              <p style={{ textAlign: "center", color: "#6a5acd" }}>در حال بارگذاری...</p>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table style={tableStyle}>
                  <thead style={theadStyle}>
                    <tr>
                      <th style={th}>تاریخ</th>
                      <th style={th}>شروع</th>
                      <th style={th}>پایان</th>
                      <th style={th}>مرخصی</th>
                      <th style={th}>اضافه‌کار</th>
                      <th style={th}>کسرکار</th>
                      <th style={th}>توضیح</th>
                    </tr>
                  </thead>
                  <tbody>
                    {records.length === 0 ? (
                      <tr><td colSpan="7" style={{ ...td, textAlign: "center", color: "#94a3b8" }}>رکوردی نیست.</td></tr>
                    ) : (
                      records.map(r => (
                        <tr key={r._id}>
                          <td style={td}>{formatJalali(r.date)}</td>
                          <td style={td}>{r.startTime || "-"}</td>
                          <td style={td}>{r.endTime || "-"}</td>
                          <td style={td}>
                            <input type="checkbox" checked={!!r.leave} onChange={e => handleUpdateRecord(r._id, "leave", e.target.checked)} />
                          </td>
                          <td style={td}>
                            <input type="number" value={r.overtime ?? 0} onChange={e => handleUpdateRecord(r._id, "overtime", Number(e.target.value) || 0)} style={numInput} />
                          </td>
                          <td style={td}>
                            <input type="number" value={r.undertime ?? 0} onChange={e => handleUpdateRecord(r._id, "undertime", Number(e.target.value) || 0)} style={numInput} />
                          </td>
                          <td style={td}>
                            <input type="text" value={r.note || ""} onChange={e => handleUpdateRecord(r._id, "note", e.target.value)} style={textInput} />
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </>
        ) : (
          <p style={{ textAlign: "center", marginTop: "80px", color: "#94a3b8" }}>کاربری انتخاب کنید.</p>
        )}
        {error && <div style={{ marginTop: "20px", padding: "12px", background: "#ef4444", color: "#fff", borderRadius: "8px", textAlign: "center" }}>{error}</div>}
      </div>
    </div>
  );
}

// استایل‌ها
const searchStyle = { width: "100%", padding: "10px", marginBottom: "16px", background: "#334155", border: "1px solid #475569", borderRadius: "8px", color: "#fff" };
const userBtn = { width: "100%", padding: "10px 12px", textAlign: "left", background: "#334155", color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer" };
const tableStyle = { width: "100%", borderCollapse: "collapse", minWidth: "900px", background: "#1e293b", borderRadius: "12px", overflow: "hidden" };
const theadStyle = { background: "#334155" };
const th = { padding: "14px", textAlign: "center", fontWeight: "bold", fontSize: "14px", color: "#e2e8f0" };
const td = { padding: "12px", textAlign: "center", borderBottom: "1px solid #475569", fontSize: "14px", color: "#fff" };
const numInput = { width: "60px", padding: "6px", background: "#334155", border: "1px solid #475569", borderRadius: "6px", color: "#fff", textAlign: "center" };
const textInput = { width: "100%", minWidth: "120px", padding: "6px", background: "#334155", border: "1px solid #475569", borderRadius: "6px", color: "#fff" };