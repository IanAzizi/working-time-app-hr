// routes/workRecord.js
import express from "express";
import WorkRecord from "../models/WorkRecord.js";
const router = express.Router();

// دریافت لیست روزانه برای یک کاربر
router.get("/:userId", async (req, res) => {
  try {
    const records = await WorkRecord.find({ userId: req.params.userId });
    res.json(records);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ایجاد رکورد جدید
router.post("/", async (req, res) => {
  try {
    const newRecord = await WorkRecord.create(req.body);
    res.status(201).json(newRecord);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "خطا در ایجاد رکورد" });
  }
});

// آپدیت رکورد خاص (برای مرخصی، تاخیر، اضافه‌کار، ...)
router.put("/:id", async (req, res) => {
  try {
    const record = await WorkRecord.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(record);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
