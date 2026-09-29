import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';

export const Home = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-900 text-white">
      <h1 className="text-4xl font-bold mb-8">Tic-Tac-Toe Capstone</h1>
      <div className="space-x-4">
        <Link to="/login">
          <Button variant="primary">Login</Button>
        </Link>
        <Link to="/register">
          <Button variant="secondary">Register</Button>
        </Link>
      </div>
    </div>
  );
};
