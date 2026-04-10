import http from "node:http";
import fs from "node:fs/promises";

import { createApp } from "./app.js";
import { connectToDatabase } from "./config/db.js";
import { env } from "./config/env.js";
import { createSocketServer } from "./sockets/index.js";

const bootstrap = async () => {
  await fs.mkdir(env.storageRoot, { recursive: true });
  await fs.mkdir(env.tempRoot, { recursive: true });

  await connectToDatabase(env.mongoUri);

  const httpServer = http.createServer();
  const io = createSocketServer({ httpServer, clientUrl: env.clientUrl });
  const app = await createApp({ env, io });

  httpServer.removeAllListeners("request");
  httpServer.on("request", app);

  httpServer.listen(env.port, () => {
    console.log(`Backend running on http://localhost:${env.port}`);
  });
};

bootstrap().catch((error) => {
  console.error(error);
  process.exit(1);
});

