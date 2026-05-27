import React, { useState } from 'react';
import './ChessBoard.css';

const COLUMNS = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const ROWS = ['8', '7', '6', '5', '4', '3', '2', '1'];

export default function ChessBoard({ board, onMove, getValidMoves, disabled }) {
  const [selectedSquare, setSelectedSquare] = useState(null);
  const [validMoves, setValidMoves] = useState([]);
  const [lastMove, setLastMove] = useState(null); // { from, to }

  const handleSquareClick = (square, piece) => {
    if (disabled) return;

    if (selectedSquare) {
      if (selectedSquare === square) {
        setSelectedSquare(null);
        setValidMoves([]);
        return;
      }

      const success = onMove(selectedSquare, square);
      if (success) {
        setLastMove({ from: selectedSquare, to: square });
        setSelectedSquare(null);
        setValidMoves([]);
      } else {
        // Select new piece if there is one
        if (piece) {
          setSelectedSquare(square);
          setValidMoves(getValidMoves(square));
        } else {
          setSelectedSquare(null);
          setValidMoves([]);
        }
      }
    } else {
      if (piece) {
        setSelectedSquare(square);
        setValidMoves(getValidMoves(square));
      }
    }
  };

  return (
    <div className="chessboard-wrapper">
      {/* Column labels top */}
      <div style={{ display: 'grid', gridTemplateColumns: '24px repeat(8, 1fr) 24px', width: '100%' }}>
        <span />
        {COLUMNS.map(c => (
          <span key={c} className="coord-label" style={{ textAlign: 'center' }}>{c}</span>
        ))}
        <span />
      </div>

      <div style={{ display: 'flex', alignItems: 'stretch' }}>
        {/* Row labels left */}
        <div style={{ display: 'grid', gridTemplateRows: 'repeat(8, 1fr)', padding: '9px 0' }}>
          {ROWS.map(r => (
            <span key={r} className="coord-label" style={{ height: '100%', display: 'flex', alignItems: 'center' }}>{r}</span>
          ))}
        </div>

        <div className="chessboard-container">
          <div className={`chessboard${disabled ? ' disabled' : ''}`}>
            {ROWS.map((row, rowIndex) =>
              COLUMNS.map((col, colIndex) => {
                const square = `${col}${row}`;
                const piece = board[rowIndex][colIndex];
                const isLight = (rowIndex + colIndex) % 2 === 0;
                const isSelected = selectedSquare === square;
                const isValidMove = validMoves.includes(square);
                const isValidCapture = isValidMove && piece !== null;
                const isLastMove = lastMove && (lastMove.from === square || lastMove.to === square);

                return (
                  <div
                    key={square}
                    id={`sq-${square}`}
                    className={[
                      'square',
                      isLight ? 'light' : 'dark',
                      isSelected ? 'selected' : '',
                      isLastMove && !isSelected ? 'last-move' : '',
                      isValidMove && !isValidCapture ? 'valid-move' : '',
                      isValidCapture ? 'valid-capture' : '',
                    ].filter(Boolean).join(' ')}
                    onClick={() => handleSquareClick(square, piece)}
                    title={square}
                  >
                    {piece && (
                      <div
                        className="piece"
                        style={{
                          backgroundImage: `url('/assets/${piece.color}${piece.type.toUpperCase()}.svg')`
                        }}
                      />
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Row labels right */}
        <div style={{ display: 'grid', gridTemplateRows: 'repeat(8, 1fr)', padding: '9px 0' }}>
          {ROWS.map(r => (
            <span key={r} className="coord-label" style={{ height: '100%', display: 'flex', alignItems: 'center' }}>{r}</span>
          ))}
        </div>
      </div>

      {/* Column labels bottom */}
      <div style={{ display: 'grid', gridTemplateColumns: '24px repeat(8, 1fr) 24px', width: '100%' }}>
        <span />
        {COLUMNS.map(c => (
          <span key={c} className="coord-label" style={{ textAlign: 'center' }}>{c}</span>
        ))}
        <span />
      </div>
    </div>
  );
}
