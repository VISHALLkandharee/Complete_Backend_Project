import { Request, Response, NextFunction } from "express";
import { verifyToken } from "../utilis/jwt";
import User from "../models/userModel";

interface authRequest extends Request {
  user?:{
    userId: string;
    email: string;
    role: string;
  }
}

const authenticateUser =async (req: authRequest, res: Response, next: NextFunction) => {
  try {
    const token = req.headers && req.headers.authorization?.split(" ")[1];

    if (!token)
      return res
        .status(401)
        .json({ success: false, error: "No token provided" });

        // console.log(token)

        // verify token
        const verifiedToken = verifyToken(token);
        // console.log("verifiedTokenUser", verifiedToken);

        // find user
        const user = await User.findById(verifiedToken.userId);
        // console.log("User :", user);

        if (!user) {
          return res.status(404).json({ success: false, error: "User not found" });
        }

        // attach user to request
        (req as any).user = user;

        console.log("Going next")

        next(); 
        
  } catch (error) {
    return res.status(500).json({ success: false, error: "Server Error" });
  }
};

export { authenticateUser };
