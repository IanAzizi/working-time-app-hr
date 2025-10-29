import cron from "node-cron";
import User from "../models/User.js";
import WorkSchedule from "../models/WorkSchedule.js";
import WorkRecord from "../models/WorkRecord.js";

// هر روز ساعت 00:01 اجرا می‌شود
cron.schedule("1 0 * * *", async () => {
  const today = new Date();
  const dayOfWeek = (today.getDay() + 6) % 7; // تبدیل به فرمت ما (شنبه=0)

  const users = await User.find();
  for (const user of users) {
    const schedule = await WorkSchedule.findOne({ userId: user._id, dayOfWeek });
    if (!schedule || schedule.isHoliday) continue;

    // چک کنیم که رکورد امروز از قبل ثبت نشده باشه
    const exists = await WorkRecord.findOne({ userId: user._id, date: today });
    if (!exists) {
      await WorkRecord.create({
        userId: user._id,
        date: today,
        startTime: schedule.startTime,
        endTime: schedule.endTime,
        status: "normal",
      });
    }
  }

  console.log("✅ Daily work records generated for", today.toDateString());
});
