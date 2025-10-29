//models/User.js
import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: String,
  username: { type: String, unique: true },
  password: String,
  role: { type: String, enum: ["admin", "employee"], default: "employee" },
});

export default mongoose.model("User", userSchema);
