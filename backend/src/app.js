import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import morgan from "morgan";

import { buildAuthController } from "./controllers/authController.js";
import { buildUserController } from "./controllers/userController.js";
import { buildVideoController } from "./controllers/videoController.js";
import { authenticate, authorize } from "./middleware/auth.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import { createAuthRouter } from "./routes/authRoutes.js";
import { createUserRouter } from "./routes/userRoutes.js";
import { createVideoRouter } from "./routes/videoRoutes.js";

export const createApp = async ({ env, io }) => {
  const app = express();

  const authController = buildAuthController(env);
  const userController = buildUserController();
  const videoController = buildVideoController({ io, env });

  app.use(
    cors({
      origin: env.clientUrl,
      credentials: true
    })
  );
  app.use(express.json());
  app.use(cookieParser());
  app.use(morgan("dev"));

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  app.use("/api/auth", createAuthRouter({ authController, authenticate: authenticate(env) }));
  app.use("/api/users", createUserRouter({ userController, authenticate: authenticate(env), authorize }));
  app.use(
    "/api/videos",
    await createVideoRouter({
      videoController,
      authenticate: authenticate(env),
      authorize,
      env
    })
  );

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};

