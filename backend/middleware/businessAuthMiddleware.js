import jwt from "jsonwebtoken";
import asyncHandler from "express-async-handler";
import mongoose from "mongoose";
import User from "../models/userModel.js";
import Business from "../models/business.js";

export const protectBusiness = asyncHandler(async (req, res, next) => {
  let token;

  // 🔐 Check Authorization header
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    try {
      // Extract token
      token = req.headers.authorization.split(" ")[1];

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Load user (wit
      // hout password)
      const user = await User.findById(decoded.id).select("-password");

      if (!user) {
        res.status(401);
        throw new Error("User not found");
      }

      // Role check
      if (user.role !== "business") {
        res.status(403);
        throw new Error("Not authorized as business");
      }

      // Business link validation
      if (
        !user.businessId ||
        !mongoose.Types.ObjectId.isValid(user.businessId)
      ) {
        res.status(400);
        throw new Error("Business account not linked properly");
      }

      // 🔥 Load business document
      const business = await Business.findById(user.businessId);

      if (!business) {
        res.status(404);
        throw new Error("Business not found");
      }

      // ✅ Attach to request
      req.user = user;
      req.business = business;
      console.log("USER:", user._id);
console.log("BUSINESS:", business._id);
console.log(
  "AUTH HEADER:",
  req.headers.authorization
);
      

      next();
    } catch (error) {
      console.error("Auth Error:", error.message);
      res.status(res.statusCode === 200 ? 401 : res.statusCode);
      throw new Error("Not authorized, token failed");
      
    }
  } else {
    res.status(401);
    throw new Error("Not authorized, no token");
  }
});
