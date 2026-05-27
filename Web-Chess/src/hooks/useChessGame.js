import { useState, useCallback, useRef } from 'react';
import { Chess } from 'chess.js';

function computeStatus(chess) {
  if (chess.isCheckmate()) return 'Checkmate!';
  if (chess.isDraw())      return 'Draw!';
  if (chess.isCheck())     return 'Check!';
  return '';
}

export function useChessGame() {
  // gameRef holds the mutable Chess instance — always up to date
  const gameRef = useRef(new Chess());

  const [board,      setBoard]      = useState(() => gameRef.current.board());
  const [turn,       setTurn]       = useState(() => gameRef.current.turn());
  const [isGameOver, setIsGameOver] = useState(() => gameRef.current.isGameOver());
  const [status,     setStatus]     = useState('');

  const sync = useCallback(() => {
    const g = gameRef.current;
    setBoard(g.board().map(r => [...r])); // new array refs so React re-renders
    setTurn(g.turn());
    setIsGameOver(g.isGameOver());
    setStatus(computeStatus(g));
  }, []);

  const move = useCallback((from, to, promotion = 'q') => {
    try {
      const result = gameRef.current.move({ from, to, promotion });
      if (result) { sync(); return true; }
    } catch (_) {}
    return false;
  }, [sync]);

  const botMove = useCallback((moveStr) => {
    try {
      gameRef.current.move(moveStr);
      sync();
    } catch (_) {}
  }, [sync]);

  const resetGame = useCallback(() => {
    gameRef.current = new Chess();
    sync();
  }, [sync]);

  const getValidMoves = useCallback((square) => {
    if (!gameRef.current) return [];
    try {
      return gameRef.current
        .moves({ square, verbose: true })
        .map(m => m.to);
    } catch (_) {
      return [];
    }
  }, []);

  // Expose gameRef so App.jsx can read gameRef.current at call time (never stale)
  return {
    gameRef,
    board,
    turn,
    isGameOver,
    status,
    move,
    botMove,
    resetGame,
    getValidMoves,
  };
}
