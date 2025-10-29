//models workSchedule.js
import mongoose from "mongoose";

const WorkScheduleSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  dayOfWeek: {
    type: Number, // 0 = شنبه, 6 = جمعه
    required: true,
  },
  startTime: {
    type: String, // "09:00"
  },
  endTime: {
    type: String, // "17:00"
  },
  isHoliday: {
    type: Boolean,
    default: false,
  },
});

export default mongoose.model("WorkSchedule", WorkScheduleSchema);
