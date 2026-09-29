import React from 'react';

export const Input = ({ className = '', ...props }) => {
  return (
    <input
      className={`px-3 py-2 bg-slate-800 border border-slate-700 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500 ${className}`}
      {...props}
    />
  );
};
