import { useEffect, useState } from "react";
import { io } from "socket.io-client";

import { SOCKET_URL } from "../lib/config";
import { useAuth } from "../context/AuthContext";

export const useSocket = () => {
  const { user } = useAuth();
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    if (!user?.organizationId) {
      return undefined;
    }

    const nextSocket = io(SOCKET_URL, { transports: ["websocket"] });
    nextSocket.emit("tenant:join", user.organizationId);
    setSocket(nextSocket);

    return () => {
      nextSocket.disconnect();
      setSocket(null);
    };
  }, [user?.organizationId]);

  return socket;
};

