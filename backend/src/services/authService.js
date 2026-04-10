import crypto from "node:crypto";

import { User } from "../models/User.js";
import { AppError } from "../utils/AppError.js";
import { signToken } from "../utils/jwt.js";

const makeOrganizationId = (name) =>
  `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${crypto.randomBytes(3).toString("hex")}`;

export const registerUser = async ({
  fullName,
  email,
  password,
  organizationName,
  organizationId
}) => {
  if (!fullName || !email || !password) {
    throw new AppError("Full name, email, and password are required", 400);
  }

  let normalizedOrganizationId = organizationId?.trim();
  let normalizedOrganizationName = organizationName?.trim();
  let role = "viewer";

  if (!normalizedOrganizationId && !normalizedOrganizationName) {
    throw new AppError("Provide either an organisation name or organisation ID", 400);
  }

  if (!normalizedOrganizationId) {
    normalizedOrganizationId = makeOrganizationId(normalizedOrganizationName);
    role = "admin";
  } else {
    const existingOrgUser = await User.findOne({ organizationId: normalizedOrganizationId }).lean();
    if (!existingOrgUser) {
      throw new AppError("Organisation ID not found", 404);
    }

    normalizedOrganizationName = existingOrgUser.organizationName;
    role = "editor";
  }

  const existingUser = await User.findOne({
    organizationId: normalizedOrganizationId,
    email: email.toLowerCase()
  }).lean();

  if (existingUser) {
    throw new AppError("An account already exists for this email in the organisation", 409);
  }

  const passwordHash = await User.hashPassword(password);
  const user = await User.create({
    organizationId: normalizedOrganizationId,
    organizationName: normalizedOrganizationName,
    fullName,
    email,
    passwordHash,
    role
  });

  return user;
};

export const loginUser = async ({ email, password, organizationId, env }) => {
  const user = await User.findOne({
    email: email?.toLowerCase(),
    organizationId: organizationId?.trim()
  });

  if (!user || !(await user.comparePassword(password))) {
    throw new AppError("Invalid login credentials", 401);
  }

  const token = signToken({ sub: user._id.toString(), role: user.role }, env.jwtSecret, env.jwtExpiresIn);

  return {
    token,
    user: {
      id: user._id.toString(),
      organizationId: user.organizationId,
      organizationName: user.organizationName,
      email: user.email,
      fullName: user.fullName,
      role: user.role
    }
  };
};

