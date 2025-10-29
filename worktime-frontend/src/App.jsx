import React, { useState } from "react";
import Login from "./components/Login";
import AdminPanel from "./components/HRPanel";
import Dashboard from "./components/Dashboard";


export default function Page() {
  const [user, setUser] = useState(null);
  const [page, setPage] = useState(null); // "admin" | "employee"

  // اگر هنوز لاگین نشده
  if (!user) {
    return <Login setUser={setUser} setPage={setPage} />;
  }

  // هدایت بر اساس نقش
  if (page === "admin") {
    return <AdminPanel user={user} />;
  }

  return <Dashboard user={user} />;
}
