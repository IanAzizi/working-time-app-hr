// middleware/adminOnly.js
export default function adminOnly(req, res, next) {
  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "دسترسی غیرمجاز" });
  }
  next();
}
