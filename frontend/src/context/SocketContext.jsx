import { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext(null);
const socketUrl = import.meta.env.VITE_SOCKET_URL;

if (!socketUrl) {
  throw new Error('VITE_SOCKET_URL must be set to the deployed backend URL.');
}

export function SocketProvider({ children }) {
  const { user } = useAuth();
  const [socket, setSocket] = useState(null);
  const [liveNotifications, setLiveNotifications] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem('cargoflow_token');
    const s = io(socketUrl, {
      auth: { token },
      withCredentials: true,
    });

    s.on('notification:new', (notif) => {
      setLiveNotifications((prev) => [notif, ...prev]);
    });

    setSocket(s);
    return () => {
      s.disconnect();
    };
  }, [user?._id]);

  return (
    <SocketContext.Provider value={{ socket, liveNotifications, setLiveNotifications }}>
      {children}
    </SocketContext.Provider>
  );
}

export function useSocket() {
  return useContext(SocketContext);
}
