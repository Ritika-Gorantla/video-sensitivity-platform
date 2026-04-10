import { User } from "../models/User.js";
import { AppError } from "../utils/AppError.js";

export const buildUserController = () => ({
  listUsers: async (req, res) => {
    const users = await User.find({ organizationId: req.user.organizationId })
      .select("-passwordHash")
      .sort({ createdAt: -1 })
      .lean();

    return res.json({ users });
  },

  updateRole: async (req, res) => {
    const { role } = req.body;

    if (req.params.userId === req.user.id) {
      throw new AppError("You cannot change your own role from the admin panel", 400);
    }

    const target = await User.findOne({
      _id: req.params.userId,
      organizationId: req.user.organizationId
    });

    if (!target) {
      throw new AppError("User not found", 404);
    }

    if (!["viewer", "editor", "admin"].includes(role)) {
      throw new AppError("Invalid role", 400);
    }

    target.role = role;
    await target.save();

    return res.json({
      message: "Role updated",
      user: {
        id: target._id.toString(),
        fullName: target.fullName,
        email: target.email,
        role: target.role
      }
    });
  }
});
