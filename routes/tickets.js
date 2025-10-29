// backend/routes/tickets.js
import express from "express";
import Ticket from "../models/Ticket.js"; // مدل MongoDB

const router = express.Router();

// تست مسیر
router.get("/", (req, res) => {
  res.send("Ticket route is working ✅");
});

// ساخت تیکت جدید (کاربر)
router.post("/", async (req, res) => {
  try {
    const { title, description, userId } = req.body;
    if (!title || !description || !userId) {
      return res.status(400).json({ message: "تمام فیلدها الزامی هستند" });
    }

    const newTicket = new Ticket({
      title,
      description,
      userId,
      adminReply: "",
      createdAt: new Date(),
      updatedAt: new Date()
    });

    await newTicket.save();
    res.status(201).json(newTicket);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "خطا در ایجاد تیکت" });
  }
});

// دریافت همه تیکت‌های یک کاربر
router.get("/user/:userId", async (req, res) => {
  try {
    const tickets = await Ticket.find({ userId: req.params.userId }).sort({ createdAt: -1 });
    res.json(tickets);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "خطا در دریافت تیکت‌ها" });
  }
});

// دریافت همه تیکت‌ها (ادمین)
router.get("/all", async (req, res) => {
  try {
    const tickets = await Ticket.find().sort({ createdAt: -1 });
    res.json(tickets);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "خطا در دریافت تیکت‌ها" });
  }
});

// پاسخ دادن ادمین به تیکت
router.put("/reply/:ticketId", async (req, res) => {
  try {
    const { adminReply } = req.body;
    const ticket = await Ticket.findById(req.params.ticketId);
    if (!ticket) return res.status(404).json({ message: "تیکت پیدا نشد" });

    ticket.adminReply = adminReply;
    ticket.updatedAt = new Date();
    await ticket.save();

    res.json(ticket);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "خطا در ثبت پاسخ" });
  }
});

export default router;
