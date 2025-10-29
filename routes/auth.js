//routes/auth.js
import express from "express";
import { registerUser, loginUser, getMe } from "../controllers/authController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import { getAllUsers } from "../controllers/authController.js";
import adminOnly from "../middleware/adminOnly.js";
import { getUserById } from "../controllers/authController.js";
import { deleteUser } from "../controllers/authController.js";
const router = express.Router();
router.get("/", authMiddleware, adminOnly, getAllUsers);
router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/me", authMiddleware, getMe); // اطلاعات کاربر فعلی
router.get("/:id", authMiddleware, getUserById); 
router.delete("/:id", authMiddleware, deleteUser);
export default router;
