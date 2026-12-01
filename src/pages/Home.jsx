import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { IconTrophy } from '@/components/ui/Icons';

export const Home = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-900 text-white p-6">
      <h1 className="text-4xl font-bold mb-8">Tic-Tac-Toe Capstone</h1>
      <div className="flex flex-col sm:flex-row items-center gap-4">
        <div className="space-x-4">
          <Link to="/login">
            <Button variant="primary">Login</Button>
          </Link>
          <Link to="/register">
            <Button variant="secondary">Register</Button>
          </Link>
        </div>
        <Link to="/scoreboard">
          <button type="button" className="flex items-center gap-2 px-5 py-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-sm font-semibold rounded-xl transition duration-200 cursor-pointer shadow">
            <IconTrophy className="h-4 w-4" />
            Ver Scoreboard
          </button>
        </Link>
      </div>
    </div>
  );
};