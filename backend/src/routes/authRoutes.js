import express from "express";

import { asyncHandler } from "../utils/asyncHandler.js";

export const createAuthRouter = ({ authController, authenticate }) => {
  const router = express.Router();

  router.post("/register", asyncHandler(authController.register));
  router.post("/login", asyncHandler(authController.login));
  router.get("/me", authenticate, asyncHandler(authController.me));

  return router;
};

