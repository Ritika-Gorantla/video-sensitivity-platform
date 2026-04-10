import express from "express";

import { asyncHandler } from "../utils/asyncHandler.js";

export const createUserRouter = ({ userController, authenticate, authorize }) => {
  const router = express.Router();

  router.use(authenticate, authorize("admin"));
  router.get("/", asyncHandler(userController.listUsers));
  router.patch("/:userId/role", asyncHandler(userController.updateRole));

  return router;
};

