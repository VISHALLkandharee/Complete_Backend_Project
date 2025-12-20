import { NextFunction, Request, Response } from "express";
import User from "../models/userModel";
import {
  generateToken,
  generateRefreshToken,
  TokenPayload,
  verifyRefreshToken,
} from "../utilis/jwt";

// Generating Access and Refresh token
const generateAccessAndRefreshToken = async (userPaload: TokenPayload) => {
  const accessToken = generateToken(userPaload);
  const refreshToken = generateRefreshToken(userPaload);

  return { accessToken, refreshToken };
};

const registerUser = async (req: Request, res: Response) => {
  try {
    const { username, email, password, adminId } = req.body;

    // Validate required fields
    if (!username || !email || !password) {
      return res.status(400).json({
        success: false,
        error: "Please provide username, email, and password",
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: "User with given email or username already exists",
      });
    }

    // Decide role
    let role: "user" | "admin" = "user";
    if (adminId && adminId === process.env.ADMIN_ID) {
      role = "admin";
    }

    // Create user
    const newUser = new User({ username, email, password, role });
    await newUser.save();

    // Generate token
    const { refreshToken } = await generateAccessAndRefreshToken({
      userId: newUser._id.toString(),
      email: newUser.email,
      role: newUser.role,
    });

    newUser.refreshToken = refreshToken;
    await newUser.save();

    res.status(201).json({
      success: true,
      data: "User registered successfully",
      user: newUser,
      refreshToken,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Server Error",
      message: "failed due to some error",
    });
  }
};

const loginUser = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: "Please provide email and password",
      });
    }

    // Find user with password
    const user = await User.findOne({ email }).select("+password");

    if (!user) {
      return res.status(404).json({
        success: false,
        error: "User not found",
      });
    }

    // Compare password
    const isMatch = await user.comparePassword(password);
    // console.log("🔐 Password match:", isMatch);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        error: "Invalid credentials",
      });
    }

    // Generate token
    const { accessToken, refreshToken } = await generateAccessAndRefreshToken({
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
    });

    user.refreshToken = refreshToken;
    await user.save();
    // console.log("✅ Login successful");

    // Return response (don't send password and refresh token!)
    res.status(200).json({
      success: true,
      message: "User logged in successfully",
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        refreshToken: user.refreshToken,
      },
      accessToken,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: "Server Error",
    });
  }
};
// protected
const getUserProfile = async (req: Request, res: Response) => {
  try {
    const id = (req as any).user._id;

    const user = await User.findById(id).select("-password");

    if (!user)
      return res.status(404).json({ success: false, error: "User not found" });

    res.status(200).json({
      success: true,
      data: "User profile retrieved successfully!!",
      user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error || "Server Error",
    });
  }
};

async function refreshAccessToken(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { refreshToken } = req.body as { refreshToken: string };
    if (!refreshToken) {
      return res
        .status(400)
        .json({ success: false, error: "Refresh token is required" });
    }

    // Verify refresh token
    const verifiedToken = verifyRefreshToken(refreshToken);

    // find user
    const user = await User.findById(verifiedToken.userId).select("+refreshToken");
    console.log("user", user);

    if (!user) {
      return res.status(404).json({ success: false, error: "User not found" });
    }

    if (refreshToken !== user?.refreshToken) {
      return res.status(401).json({ success: false, error: "Refresh token is expired or used" });
    }

    const {accessToken} = await generateAccessAndRefreshToken({
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
    });

    // Return new access token
    res.status(200).json({
      success: true,
      accessToken, //new access token
    });
  } catch (error) {
    next(error);
  }
}

export { registerUser, loginUser, getUserProfile, refreshAccessToken };
