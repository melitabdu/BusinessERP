import asyncHandler from "express-async-handler";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/userModel.js";

const generateToken = (id, role) => {
  return jwt.sign(
    { id, role },
    process.env.JWT_SECRET, // ✅ reuse admin secret
    { expiresIn: "30d" }
  );
};

/**
 * @desc Business login (phone + password)
 * @route POST /api/business/login
 * @access Public
 */
export const businessLogin = asyncHandler(async (req, res) => {
  const { phone, password } = req.body;

  if (!phone || !password) {
    res.status(400);
    throw new Error("Phone and password are required");
  }

  const user = await User.findOne({ phone, role: "business" });

  if (!user) {
    res.status(401);
    throw new Error("Business account not found");
  }

  const isMatch = await bcrypt.compare(password, user.password);

  if (!isMatch) {
    res.status(401);
    throw new Error("Invalid credentials");
  }

  user.lastLogin = new Date();
  await user.save();

  res.json({
    token: generateToken(user._id, user.role),
    user: {
      id: user._id,
      fullName: user.fullName,
      phone: user.phone,
      role: user.role,
      businessId: user.businessId,
    },
  });
});
