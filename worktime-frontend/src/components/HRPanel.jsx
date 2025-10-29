// components/HRPanel.jsx
import React, { useState } from "react";
import Sidebar from "./hr/Sidebar";
import ManageUsers from "./hr/ManageUsers";
import WorkRecords from "./hr/WorkRecords";
import Tickets from "./hr/Tickets";
import AddUser from "./hr/AddUser";

export default function HRPanel({ user }) {
  const [activePage, setActivePage] = useState("users");

  const renderPage = () => {
    switch (activePage) {
      case "users":
        return <ManageUsers />;
      case "records":
        return <WorkRecords />;
      case "tickets":
        return <Tickets />;
      case "add-user":
        return <AddUser />;
      default:
        return <ManageUsers />;
    }
  };

  return (
    <div style={container}>
      <Sidebar active={activePage} onSelect={setActivePage} />
      <div style={content}>
        <h2>سلام {user.name} 👋</h2>
        {renderPage()}
      </div>
    </div>
  );
}

const container = {
  display: "flex",
  height: "100vh",
  background: "#0f172a",
  color: "#fff",
};

const content = {
  flex: 1,
  padding: "20px",
  overflowY: "auto",
};
