'use client';

import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { QueueResponse, Patient } from '@/types';

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:4000';

interface UseSocketReturn {
  queue: QueueResponse | null;
  lastCalled: Patient | null;
  connected: boolean;
  socket: Socket | null;
}

export function useSocket(initialQueue?: QueueResponse | null): UseSocketReturn {
  const [queue, setQueue] = useState<QueueResponse | null>(initialQueue || null);
  const [lastCalled, setLastCalled] = useState<Patient | null>(null);
  const [connected, setConnected] = useState(false);
  const [socketInst, setSocketInst] = useState<Socket | null>(null);
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    const socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
    });

    socketRef.current = socket;
    setSocketInst(socket);

    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));

    socket.on('queueUpdated', (updatedQueue: QueueResponse) => {
      setQueue(updatedQueue);
    });

    socket.on('patientCalled', ({ patient }: { patient: Patient }) => {
      setLastCalled(patient);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  return { queue, lastCalled, connected, socket: socketInst };
}
