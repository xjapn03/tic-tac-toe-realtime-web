import React from 'react';
import { Button } from '@/components/ui/Button';

export const OnlineUsersList = ({ users, onInvite }) => {
  if (users.length === 0) {
    return <p className="text-slate-400 text-center py-4">No hay otros jugadores en línea.</p>;
  }

  return (
    <ul className="space-y-2">
      {users.map(user => (
        <li key={user.id} className="flex items-center justify-between bg-slate-800 p-4 rounded-lg shadow border border-slate-700">
          <span className="font-semibold">{user.username}</span>
          <Button variant="primary" onClick={() => onInvite(user.id)}>Invitar</Button>
        </li>
      ))}
    </ul>
  );
};
