import React from 'react';
import { Button } from '@/components/ui/Button';

export const InvitationModal = ({ invitation, queueLength = 0, onAccept, onDecline }) => {
  if (!invitation) return null;

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-slate-800 p-6 rounded-lg shadow-xl max-w-sm w-full border border-slate-700">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold">¡Nueva Invitación!</h3>
          {queueLength > 1 && (
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-700 text-slate-300">
              1 de {queueLength}
            </span>
          )}
        </div>
        <p className="mb-6">
          <span className="font-semibold text-blue-400">{invitation.fromUsername}</span> te ha retado a una partida.
        </p>
        <div className="flex space-x-4">
          <Button variant="primary" className="flex-1 bg-green-600 hover:bg-green-700" onClick={() => onAccept(invitation.inviteId)}>
            Aceptar
          </Button>
          <Button variant="danger" className="flex-1" onClick={() => onDecline(invitation.inviteId)}>
            Rechazar
          </Button>
        </div>
      </div>
    </div>
  );
};
