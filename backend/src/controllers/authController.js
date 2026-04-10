import { User } from "../models/User.js";
import { loginUser, registerUser } from "../services/authService.js";

export const buildAuthController = (env) => ({
  register: async (req, res) => {
    const user = await registerUser(req.body);

    return res.status(201).json({
      message: "Registration successful",
      user: {
        id: user._id.toString(),
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        organizationId: user.organizationId,
        organizationName: user.organizationName
      }
    });
  },

  login: async (req, res) => {
    const result = await loginUser({ ...req.body, env });
    return res.json(result);
  },

  me: async (req, res) => {
    const user = await User.findById(req.user.id).lean();
    return res.json({
      user: {
        id: user._id.toString(),
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        organizationId: user.organizationId,
        organizationName: user.organizationName
      }
    });
  }
});

