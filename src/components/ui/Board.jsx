import React from 'react';

/**
 * Cuadricula 3x3 del tablero. Solo renderiza el estado que envia el servidor:
 * el cliente no calcula jugadas (autoridad del servidor).
 */
export function Board({ board, onCellClick, disabled }) {
  const safeBoard = Array.isArray(board) ? board : Array(9).fill(null);

  return (
    <div className="grid grid-cols-3 grid-rows-3 gap-3 w-80 h-80 mx-auto bg-slate-800 p-4 rounded-xl shadow-lg border border-slate-700">
      {safeBoard.map((cell, index) => {
        const isEmpty = cell === null || cell === undefined || cell === '';

        return (
          <button
            key={index}
            type="button"
            aria-label={`Casilla ${index}${cell ? `: ${cell}` : ' vacia'}`}
            onClick={() => isEmpty && !disabled && onCellClick(index)}
            disabled={disabled || !isEmpty}
            className={`w-full h-full flex items-center justify-center rounded-lg transition-all duration-200 overflow-hidden ${
              !isEmpty ? 'bg-slate-700 cursor-not-allowed' : 'bg-slate-900 hover:bg-slate-700 cursor-pointer'
            }`}
          >
            <span
              className={`text-4xl font-extrabold leading-none select-none ${
                cell === 'X' ? 'text-blue-400' : 'text-rose-400'
              }`}
            >
              {cell}
            </span>
          </button>
        );
      })}
    </div>
  );
}
