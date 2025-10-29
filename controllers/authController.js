// controller/authCountroller.js
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import WorkSchedule from "../models/WorkSchedule.js";

// الگوی پیش‌فرض هفته برای هر کاربر جدید
const defaultSchedule = [
  { dayOfWeek: 0, startTime: "09:00", endTime: "17:00", isHoliday: false },
  { dayOfWeek: 1, startTime: "09:00", endTime: "17:00", isHoliday: false },
  { dayOfWeek: 2, startTime: "09:00", endTime: "17:00", isHoliday: false },
  { dayOfWeek: 3, startTime: "09:00", endTime: "17:00", isHoliday: false },
  { dayOfWeek: 4, startTime: "09:00", endTime: "17:00", isHoliday: false },
  { dayOfWeek: 4, startTime: "09:00", endTime: "13:00", isHoliday: false },
  { dayOfWeek: 6, isHoliday: true },
];

export const registerUser = async (req, res) => {
  try {
    const { name, username, password, role } = req.body;

    if (!name || !username || !password) {
      return res.status(400).json({ message: "تمام فیلدها الزامی هستند" });
    }

    const existing = await User.findOne({ username });
    if (existing) {
      return res.status(400).json({ message: "نام کاربری قبلاً ثبت شده است" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await User.create({
      name,
      username,
      password: hashedPassword,
      role: role || "employee",
    });

    // ایجاد WorkSchedule پیش‌فرض برای کاربر
    const schedules = defaultSchedule.map((d) => ({
      ...d,
      userId: newUser._id,
    }));
    await WorkSchedule.insertMany(schedules);

    res.status(201).json({
      message: "کاربر با موفقیت ثبت شد و برنامه کاری پیش‌فرض ساخته شد",
      user: { id: newUser._id, name: newUser.name, role: newUser.role },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "خطای سرور" });
  }
};

export const loginUser = async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = await User.findOne({ username });
    if (!user) return res.status(404).json({ message: "کاربر یافت نشد" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: "رمز عبور اشتباه است" });

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      message: "ورود موفقیت‌آمیز",
      token,
      user: { id: user._id, name: user.name, role: user.role },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "خطای سرور" });
  }
};

export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) return res.status(404).json({ message: "کاربر یافت نشد" });
    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "خطای سرور" });
  }
};
export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password"); // بدون پسورد
    res.json(users);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "خطای سرور" });
  }
};
export const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");
    if (!user) return res.status(404).json({ message: "کاربر یافت نشد" });
    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "خطای سرور" });
  }
};
// controllers/authController.js
export const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "کاربر یافت نشد" });

    await user.deleteOne(); // حذف کاربر
    res.json({ message: "کاربر با موفقیت حذف شد" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "خطای سرور" });
  }
};


