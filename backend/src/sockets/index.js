import { Server } from "socket.io";

export const createSocketServer = ({ httpServer, clientUrl }) => {
  const io = new Server(httpServer, {
    cors: {
      origin: clientUrl,
      credentials: true
    }
  });

  io.on("connection", (socket) => {
    socket.on("tenant:join", (organizationId) => {
      if (organizationId) {
        socket.join(organizationId);
      }
    });
  });

  return io;
};

