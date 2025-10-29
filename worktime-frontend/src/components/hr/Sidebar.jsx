// components/hr/Sidebar.jsx
import React from "react";

export default function Sidebar({ active, onSelect }) {
  const items = [
    { key: "users", label: "مدیریت کاربران" },
    { key: "records", label: "کارکردها" },
    { key: "tickets", label: "تیکت‌ها" },
    { key: "add-user", label: "افزودن کاربر جدید" },
  ];

  return (
    <div style={sidebar}>
      <h3 style={logo}>🧭 HR Panel</h3>
      <ul style={menu}>
        {items.map((item) => (
          <li
            key={item.key}
            onClick={() => onSelect(item.key)}
            style={{
              ...menuItem,
              background:
                active === item.key ? "rgba(255,255,255,0.15)" : "transparent",
            }}
          >
            {item.label}
          </li>
        ))}
      </ul>
    </div>
  );
}

const sidebar = {
  width: "240px",
  background: "#1e293b",
  padding: "20px",
  borderLeft: "2px solid #334155",
  display: "flex",
  flexDirection: "column",
};

const logo = {
  marginBottom: "30px",
  textAlign: "center",
};

const menu = {
  listStyle: "none",
  padding: 0,
  margin: 0,
};

const menuItem = {
  padding: "12px",
  borderRadius: "8px",
  cursor: "pointer",
  marginBottom: "8px",
  transition: "background 0.2s",
};
