//models/Worktime.js

import mongoose from "mongoose";

const worktimeSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  month: String, // مثال: "1403-07"
  records: [
    {
      date: String,
      startTime: String,
      endTime: String,
      totalHours: Number,
      description: String,
    },
  ],
});

export default mongoose.model("Worktime", worktimeSchema);
