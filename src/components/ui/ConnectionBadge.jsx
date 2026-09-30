import React from 'react';
import { useSocket } from '@/context/SocketContext';

export const ConnectionBadge = () => {
  const { status } = useSocket();

  const colors = {
    connected: 'bg-green-500',
    connecting: 'bg-yellow-500',
    disconnected: 'bg-red-500',
    unauthorized: 'bg-red-700',
  };

  return (
    <div className="flex items-center space-x-2 bg-slate-800 px-3 py-1.5 rounded-full shadow border border-slate-700">
      <div className={`w-3 h-3 rounded-full animate-pulse ${colors[status] || 'bg-slate-500'}`}></div>
      <span className="text-sm font-medium capitalize text-slate-300">{status}</span>
    </div>
  );
};
