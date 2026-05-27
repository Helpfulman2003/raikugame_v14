import React, { useState, useEffect } from 'react';
import './App.css';
import { useChessGame } from './hooks/useChessGame';
import ChessBoard from './components/ChessBoard';
import { getBestMove } from './utils/chessAI';

function App() {
  const { gameRef, board, turn, isGameOver, status, move, botMove, resetGame, getValidMoves } = useChessGame();
  const [gameMode, setGameMode] = useState('menu'); // 'menu' | 'pvp' | 'pvc'
  const [isBotThinking, setIsBotThinking] = useState(false);

  useEffect(() => {
    if (gameMode === 'pvc' && turn === 'b' && !isGameOver) {
      setIsBotThinking(true);
      const timer = setTimeout(() => {
        const bestMove = getBestMove(gameRef.current, 3);
        if (bestMove) botMove(bestMove);
        setIsBotThinking(false);
      }, 10);
      return () => clearTimeout(timer);
    }
  }, [turn, gameMode, isGameOver, gameRef, botMove]);

  const startGame = (mode) => {
    resetGame();
    setGameMode(mode);
  };

  const handleMove = (source, target) => {
    if (gameMode === 'pvc' && (turn === 'b' || isBotThinking)) return false;
    return move(source, target);
  };

  if (gameMode === 'menu') {
    return (
      <div className="app-container">
        <div className="menu-screen">
          <h1 className="title">Raiku Chess</h1>
          <p className="subtitle">Select your battle mode</p>

          <div className="menu-panel glass-panel">
            <p className="menu-title">Game Mode</p>

            <button className="menu-button" onClick={() => startGame('pvc')}>
              <span className="btn-label">
                Player vs Computer
                <span>Challenge the AI engine</span>
              </span>
            </button>

            <button className="menu-button" onClick={() => startGame('pvp')}>
              <span className="btn-label">
                Player vs Player
                <span>Local 1v1</span>
              </span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const winnerText = isGameOver && status === 'Checkmate!'
    ? (turn === 'w' ? '⚫ Black Wins!' : '⚪ White Wins!')
    : null;

  return (
    <div className="app-container">
      <h1 className="title">Raiku Chess</h1>

      <div className="game-layout">
        <ChessBoard board={board} onMove={handleMove} getValidMoves={getValidMoves} disabled={isBotThinking} />

        <div className="info-panel glass-panel">
          <p className="panel-label">Game Info</p>

          <div className="mode-badge">
            {gameMode === 'pvc' ? 'Computer vs Player' : 'Player vs Player'}
          </div>

          <div className="panel-divider" />

          <div className="turn-indicator">
            <span className={`turn-dot ${turn}`} />
            {turn === 'w' ? 'White to move' : 'Black to move'}
          </div>

          {isBotThinking && (
            <div className="bot-thinking">
              Calculating
              <span className="thinking-dots">
                <span>.</span><span>.</span><span>.</span>
              </span>
            </div>
          )}

          {status === 'Check!' && !isBotThinking && (
            <div className="status-badge check">Check!</div>
          )}

          {winnerText && (
            <div className="status-badge checkmate">{winnerText.replace(/[⚫⚪] /, '')}</div>
          )}

          {isGameOver && status !== 'Checkmate!' && (
            <div className="status-badge draw">Draw</div>
          )}

          <div className="panel-divider" />

          <button className="reset-button" onClick={() => resetGame()}>
            New Game
          </button>

          <button className="back-button" onClick={() => setGameMode('menu')}>
            Main Menu
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;
