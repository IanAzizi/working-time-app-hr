// components/hr/AdminTicketsPanel.jsx
import { useState, useEffect } from "react";
import api from "../../services/api";

export default function AdminTicketsPanel() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reply, setReply] = useState({});

  // دریافت همه تیکت‌ها + اطلاعات کاربر
  const fetchTickets = async () => {
    setLoading(true);
    try {
      const res = await api.get("/ticket/all");
      const ticketsWithUsers = await Promise.all(
        res.data.map(async (t) => {
          try {
            const userRes = await api.get(`/auth/${t.userId}`);
            return { ...t, user: userRes.data };
          } catch {
            return { ...t, user: { name: "کاربر حذف‌شده" } };
          }
        })
      );
      setTickets(ticketsWithUsers);
    } catch (err) {
      console.error("خطا:", err);
      setError("خطا در دریافت تیکت‌ها");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const handleReply = async (ticketId) => {
    if (!reply[ticketId]?.trim()) {
      alert("لطفاً پاسخ را وارد کنید");
      return;
    }

    try {
      await api.put(`/ticket/reply/${ticketId}`, { 
        adminReply: reply[ticketId] 
      });
      
      setReply(prev => ({ ...prev, [ticketId]: "" }));
      fetchTickets();
      alert("پاسخ با موفقیت ثبت شد");
    } catch (err) {
      console.error(err);
      alert("خطا در ثبت پاسخ");
    }
  };

  if (loading) {
    return <div style={{ textAlign: "center", padding: "40px", color: "#e2e8f0" }}>
      <p>در حال بارگذاری تیکت‌ها...</p>
    </div>;
  }

  return (
    <div style={{ 
      maxWidth: "900px", 
      margin: "20px auto", 
      padding: "20px",
      background: "#1e293b",
      borderRadius: "12px",
      color: "#fff"
    }}>
      <h2 style={{ textAlign: "center", marginBottom: "30px", color: "#e2e8f0" }}>
        مدیریت تیکت‌های پشتیبانی
      </h2>

      {tickets.length === 0 ? (
        <p style={{ textAlign: "center", color: "#94a3b8" }}>
          تیکتی برای پاسخ وجود ندارد
        </p>
      ) : (
        tickets.map((t) => (
          <div key={t._id} style={ticketCard}>
            <div style={ticketHeader}>
              <strong style={{ color: "#fff", fontSize: "16px" }}>
                {t.title}
              </strong>
              <span style={{ 
                fontSize: "12px", 
                color: "#94a3b8",
                padding: "4px 8px",
                background: "#334155",
                borderRadius: "12px"
              }}>
                {new Date(t.createdAt).toLocaleDateString('fa-IR')}
              </span>
            </div>

            {/* نمایش نام کاربر */}
            <div style={ticketUser}>
              کاربر: <strong style={{ color: "#60a5fa" }}>{t.user?.name || "نامشخص"}</strong>
            </div>

            <p style={{ 
              color: "#e2e8f0", 
              background: "#334155", 
              padding: "12px", 
              borderRadius: "8px",
              margin: "12px 0"
            }}>
              {t.description}
            </p>

            {t.adminReply ? (
              <div style={adminReplyStyle}>
                <strong>پاسخ ثبت شده:</strong>
                <p style={{ margin: "8px 0 0", color: "#60a5fa" }}>
                  {t.adminReply}
                </p>
              </div>
            ) : (
              <div style={replyFormStyle}>
                <input
                  type="text"
                  placeholder="پاسخ خود را اینجا بنویسید..."
                  value={reply[t._id] || ""}
                  onChange={(e) => setReply({ 
                    ...reply, 
                    [t._id]: e.target.value 
                  })}
                  style={replyInput}
                  maxLength={500}
                />
                <button
                  onClick={() => handleReply(t._id)}
                  disabled={!reply[t._id]?.trim()}
                  style={{
                    ...replyButton,
                    background: reply[t._id]?.trim() ? "#10b981" : "#64748b",
                    cursor: reply[t._id]?.trim() ? "pointer" : "not-allowed"
                  }}
                >
                  ثبت پاسخ
                </button>
              </div>
            )}
          </div>
        ))
      )}

      {error && (
        <div style={{ 
          background: "#ef4444", 
          color: "white", 
          padding: "12px", 
          borderRadius: "8px", 
          textAlign: "center",
          marginTop: "20px"
        }}>
          {error}
        </div>
      )}
    </div>
  );
}

// استایل‌های زیبا
const ticketCard = {
  background: "#0f172a",
  border: "1px solid #475569",
  borderRadius: "12px",
  padding: "20px",
  marginBottom: "20px",
  boxShadow: "0 4px 12px rgba(0,0,0,0.3)"
};

const ticketHeader = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: "12px"
};

const ticketUser = {
  background: "#3b82f6",
  padding: "6px 12px",
  borderRadius: "20px",
  display: "inline-block",
  fontSize: "13px",
  marginBottom: "12px"
};

const adminReplyStyle = {
  background: "#000000ff",
  padding: "16px",
  borderRadius: "8px",
  borderLeft: "4px solid #000000ff"
};

const replyFormStyle = {
  display: "flex",
  gap: "10px",
  padding: "16px",
  background: "#334155",
  borderRadius: "8px"
};

const replyInput = {
  flex: 1,
  padding: "10px 14px",
  background: "#1e293b",
  border: "1px solid #475569",
  borderRadius: "6px",
  color: "#fff",
  fontSize: "14px"
};

const replyButton = {
  padding: "10px 20px",
  color: "#fff",
  border: "none",
  borderRadius: "6px",
  fontWeight: "bold",
  fontSize: "14px"
};