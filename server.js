import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";

import authRoutes from "./routes/auth.js";
import worktimeRoutes from "./routes/worktime.js";
import ticketRoutes from "./routes/tickets.js";
import workRecordRoutes from "./routes/workRecord.js";

dotenv.config();
connectDB();

const app = express();

// لیست آدرس‌های مجاز (فرانت‌اند)
const allowedOrigins = [
  "http://localhost:3001",
  "http://127.0.0.1:3001",
  "http://office.bandarabbasmall.com:3001",
  "https://office.bandarabbasmall.com:3001"
];

app.use(cors({
  origin: (origin, callback) => {
    // اجازه از هرجا (فقط در توسعه)
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("CORS not allowed"));
    }
  },
  credentials: true, // مهم!
  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json());
app.use("/uploads", express.static("uploads"));

app.use("/api/auth", authRoutes);
app.use("/api/worktime", worktimeRoutes);
app.use("/api/ticket", ticketRoutes);
app.use("/api/workrecords", workRecordRoutes);

// تست
app.get("/", (req, res) => {
  res.send("Backend is LIVE! CORS fixed.");
});

const PORT = process.env.PORT || 3009;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`CORS allowed: ${allowedOrigins.join(", ")}`);
});