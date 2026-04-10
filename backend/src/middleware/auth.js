import { User } from "../models/User.js";
import { AppError } from "../utils/AppError.js";
import { verifyToken } from "../utils/jwt.js";

export const authenticate = (env) => async (req, res, next) => {
  const header = req.headers.authorization;
  const queryToken = typeof req.query.token === "string" ? req.query.token : null;

  if (!header?.startsWith("Bearer ") && !queryToken) {
    return next(new AppError("Authentication required", 401));
  }

  const token = header?.startsWith("Bearer ") ? header.slice(7) : queryToken;

  try {
    const payload = verifyToken(token, env.jwtSecret);
    const user = await User.findById(payload.sub).lean();

    if (!user) {
      return next(new AppError("User no longer exists", 401));
    }

    req.user = {
      id: user._id.toString(),
      organizationId: user.organizationId,
      organizationName: user.organizationName,
      email: user.email,
      fullName: user.fullName,
      role: user.role
    };

    return next();
  } catch {
    return next(new AppError("Invalid or expired token", 401));
  }
};

export const authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return next(new AppError("You do not have permission for this action", 403));
  }

  return next();
};
