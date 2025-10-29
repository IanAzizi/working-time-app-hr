// components/Dashboard.jsx
import { useEffect, useState } from "react";
import api from "../services/api";
import moment from "jalali-moment";

export default function Dashboard({ user }) {
  const [records, setRecords] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("work"); // work | tickets
  const [newTicket, setNewTicket] = useState({ title: "", description: "" });
  const [showNewTicket, setShowNewTicket] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [workRes, ticketRes] = await Promise.all([
          api.get(`/workrecords/${user._id || user.id}`),
          api.get(`/ticket/user/${user._id || user.id}`)
        ]);
        setRecords(workRes.data || []);
        setTickets(ticketRes.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  if (loading) return <p style={{ textAlign: "center" }}>در حال بارگذاری...</p>;

  // ——— محاسبه ماه جاری (جلالی) ———
  const now = moment();
  const currentJalaliMonth = now.jMonth() + 1;
  const currentJalaliYear = now.jYear();

  const thisMonthRecords = records.filter(r => {
    const recordDate = moment(r.date);
    return recordDate.jYear() === currentJalaliYear && recordDate.jMonth() + 1 === currentJalaliMonth;
  });

  const leaveDays = thisMonthRecords.filter(r => r.leave).length;
  const totalWorkHours = thisMonthRecords.reduce((sum, r) => {
    if (r.leave || !r.startTime || !r.endTime) return sum;
    const [sh, sm] = r.startTime.split(":").map(Number);
    const [eh, em] = r.endTime.split(":").map(Number);
    return sum + ((eh * 60 + em) - (sh * 60 + sm)) / 60;
  }, 0);

  const totalOvertime = thisMonthRecords.reduce((sum, r) => sum + (r.overtime || 0), 0);
  const totalUndertime = thisMonthRecords.reduce((sum, r) => sum + (r.undertime || 0), 0);

  const persianMonths = [
    "فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور",
    "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"
  ];
  const monthName = `${persianMonths[currentJalaliMonth - 1]} ${currentJalaliYear}`;

  const formatJalali = (iso) => moment(iso).format("jYYYY/jMM/jDD");

  // ——— ارسال تیکت جدید ———
  const handleSubmitTicket = async () => {
    if (!newTicket.title || !newTicket.description) {
      alert("عنوان و توضیحات الزامی هستند.");
      return;
    }

    try {
      const res = await api.post("/ticket", { ...newTicket, userId: user._id || user.id });
      setTickets([res.data, ...tickets]);
      setNewTicket({ title: "", description: "" });
      setShowNewTicket(false);
      alert("تیکت با موفقیت ارسال شد!");
    } catch (err) {
      alert("خطا در ارسال تیکت");
    }
  };

  return (
    <div style={{ padding: "20px", fontFamily: "Tahoma, sans-serif", maxWidth: "1200px", margin: "0 auto" }}>
      <h2 style={{ margin: "0 0 20px", color: "#000", textAlign: "center" }}>
        داشبورد {user.name}
      </h2>

      {/* تب‌ها */}
      <div style={{ display: "flex", gap: "12px", marginBottom: "24px", justifyContent: "center" }}>
        <TabButton active={activeTab === "work"} onClick={() => setActiveTab("work")}>
          کارکرد
        </TabButton>
        <TabButton active={activeTab === "tickets"} onClick={() => setActiveTab("tickets")}>
          تیکت‌ها
        </TabButton>
      </div>

      {/* ——— بخش کارکرد ——— */}
      {activeTab === "work" && (
        <>
          <h3 style={{ margin: "0 0 16px", color: "#1e293b" }}>خلاصه {monthName}</h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "16px", marginBottom: "30px" }}>
            <SummaryCard icon="L" value={leaveDays} label="روز مرخصی" color="#f59e0b" />
            <SummaryCard icon="C" value={totalWorkHours.toFixed(1)} label="ساعت کارکرد" color="#3b82f6" />
            <SummaryCard icon="U" value={`+${totalOvertime}`} label="اضافه‌کار" color="#10b981" />
            <SummaryCard icon="D" value={`-${totalUndertime}`} label="کسر کار" color="#ef4444" />
          </div>

          <h3 style={{ margin: "0 0 16px", color: "#1e293b" }}>جدول کارکرد</h3>
          <div style={{ overflowX: "auto", borderRadius: "12px", boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }}>
            <table style={tableStyle}>
              <thead style={theadStyle}>
                <tr>
                  <th style={th}>تاریخ</th>
                  <th style={th}>شروع</th>
                  <th style={th}>پایان</th>
                  <th style={th}>مرخصی</th>
                  <th style={th}>اضافه</th>
                  <th style={th}>کسر</th>
                  <th style={th}>توضیح</th>
                </tr>
              </thead>
              <tbody>
                {records.length === 0 ? (
                  <tr><td colSpan="7" style={{ ...td, color: "#94a3b8" }}>رکوردی نیست.</td></tr>
                ) : (
                  records.map(r => (
                    <tr key={r._id}>
                      <td style={td}>{formatJalali(r.date)}</td>
                      <td style={td}>{r.startTime || "-"}</td>
                      <td style={td}>{r.endTime || "-"}</td>
                      <td style={td}>{r.leave ? <span style={{ color: "#f59e0b", fontWeight: "bold" }}>مرخصی</span> : "-"}</td>
                      <td style={td}>{r.overtime > 0 ? <span style={{ color: "#10b981" }}>+{r.overtime}</span> : "-"}</td>
                      <td style={td}>{r.undertime > 0 ? <span style={{ color: "#ef4444" }}>-{r.undertime}</span> : "-"}</td>
                      <td style={td}>{r.note || "-"}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* ——— بخش تیکت‌ها ——— */}
      {activeTab === "tickets" && (
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
            <h3 style={{ margin: 0, color: "#1e293b" }}>تیکت‌های شما</h3>
            <button
              onClick={() => setShowNewTicket(true)}
              style={{ padding: "8px 16px", background: "#6a5acd", color: "#fff", border: "none", borderRadius: "8px", fontWeight: "bold", cursor: "pointer" }}
            >
              + تیکت جدید
            </button>
          </div>

          {/* فرم ارسال تیکت */}
          {showNewTicket && (
            <div style={{ background: "#f8fafc", padding: "16px", borderRadius: "12px", marginBottom: "20px", border: "1px solid #e2e8f0" }}>
              <input
                placeholder="عنوان تیکت"
                value={newTicket.title}
                onChange={e => setNewTicket({ ...newTicket, title: e.target.value })}
                style={{ ...inputStyle, marginBottom: "12px" }}
              />
              <textarea
                placeholder="توضیحات کامل..."
                value={newTicket.description}
                onChange={e => setNewTicket({ ...newTicket, description: e.target.value })}
                rows="4"
                style={{ ...textareaStyle, marginBottom: "12px" }}
              />
              <div style={{ display: "flex", gap: "8px" }}>
                <button onClick={handleSubmitTicket} style={btnPrimary}>ارسال تیکت</button>
                <button onClick={() => { setShowNewTicket(false); setNewTicket({ title: "", description: "" }); }} style={btnSecondary}>انصراف</button>
              </div>
            </div>
          )}

          {/* لیست تیکت‌ها */}
          {tickets.length === 0 ? (
            <p style={{ textAlign: "center", color: "#94a3b8" }}>تیکتی ثبت نشده است.</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              {tickets.map(t => (
                <div key={t._id} style={{ background: "#fff", borderRadius: "12px", padding: "16px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)", border: "1px solid #e2e8f0" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                    <h4 style={{ margin: 0, color: "#1e293b", fontSize: "16px" }}>{t.title}</h4>
                    <span style={{ fontSize: "12px", color: "#64748b" }}>{formatJalali(t.createdAt)}</span>
                  </div>
                  <p style={{ margin: "8px 0", color: "#475569", whiteSpace: "pre-wrap" }}>{t.description}</p>
                  {t.adminReply && (
                    <div style={{ background: "#f0f9ff", padding: "12px", borderRadius: "8px", marginTop: "12px", borderLeft: "4px solid #0ea5e9" }}>
                      <strong style={{ color: "#0369a1" }}>پاسخ ادمین:</strong>
                      <p style={{ margin: "4px 0 0", color: "#0c4a6e" }}>{t.adminReply}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// کامپوننت‌ها و استایل‌ها
const TabButton = ({ children, active, onClick }) => (
  <button
    onClick={onClick}
    style={{
      padding: "10px 20px",
      background: active ? "#6a5acd" : "#e2e8f0",
      color: active ? "#fff" : "#475569",
      border: "none",
      borderRadius: "8px",
      fontWeight: "bold",
      cursor: "pointer",
      transition: "all 0.2s"
    }}
  >
    {children}
  </button>
);

const SummaryCard = ({ icon, value, label, color }) => (
  <div style={{ ...summaryCard, border: `2px solid ${color}` }}>
    <div style={summaryIcon(color)}>{icon}</div>
    <div style={summaryValue}>{value}</div>
    <div style={summaryLabel}>{label}</div>
  </div>
);

const inputStyle = { width: "100%", padding: "10px", border: "1px solid #cbd5e1", borderRadius: "8px", fontSize: "14px" };
const textareaStyle = { ...inputStyle, resize: "vertical" };
const btnPrimary = { padding: "8px 16px", background: "#10b981", color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "bold" };
const btnSecondary = { ...btnPrimary, background: "#94a3b8" };

const summaryCard = { background: "#0f172a", padding: "16px", borderRadius: "10px", textAlign: "center", boxShadow: "0 2px 8px rgba(0,0,0,0.2)" };
const summaryIcon = (c) => ({ width: "40px", height: "40px", margin: "0 auto 8px", background: c, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: "bold", fontSize: "14px" });
const summaryValue = { fontSize: "24px", fontWeight: "bold", color: "#fff", margin: "4px 0" };
const summaryLabel = { fontSize: "13px", color: "#94a3b8" };

const tableStyle = { width: "100%", borderCollapse: "collapse", minWidth: "800px", background: "#fff", borderRadius: "8px", overflow: "hidden" };
const theadStyle = { background: "#f1f5f9" };
const th = { padding: "12px", textAlign: "center", fontWeight: "bold", fontSize: "14px", color: "#1e293b" };
const td = { padding: "10px", textAlign: "center", fontSize: "14px", color: "#475569", borderBottom: "1px solid #e2e8f0" };