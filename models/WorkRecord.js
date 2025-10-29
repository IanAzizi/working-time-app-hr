import mongoose from "mongoose";

const WorkRecordSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  date: {
    type: Date,
    required: true,
  },
  startTime: String,
  endTime: String,
  leave: {
    type: Boolean,
    default: false,
  },
  overtime: {
    type: Number,
    default: 0,
  },
  undertime: {
    type: Number,
    default: 0,
  },
  note: String,
  isHoliday: {
    type: Boolean,
    default: false,
  },
  // status اختیاری (می‌تونی نگه داری یا حذف کنی)
  status: {
    type: String,
    enum: ["normal", "leave", "absent", "late", "overtime"],
    default: "normal",
  },
});

export default mongoose.model("WorkRecord", WorkRecordSchema);