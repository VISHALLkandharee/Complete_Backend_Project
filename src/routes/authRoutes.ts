import expres from "express";
const router = expres.Router();

// import controllers
import {
  registerUser,
  loginUser,
  getUserProfile,
  refreshAccessToken,
} from "../controllers/authController";

// import midllewares

//  for protected route
import { authenticateUser } from "../middlewares/authMiddleware";

// for request validation
import {
  validateRequest,
  registerSchema,
  loginSchema,
} from "../middlewares/validateRequestMiddleware";

// for rates limiting
import { authLimiter } from "../middlewares/rateLimitterMiddleware";

router.post(
  "/signup",
  authLimiter,
  validateRequest(registerSchema),
  registerUser
);
router.post("/login", authLimiter, validateRequest(loginSchema), loginUser);

// protected route
router.get("/profile", authenticateUser, getUserProfile);

// refresh the access token
router.post("/refresh-token", refreshAccessToken);


export default router;
