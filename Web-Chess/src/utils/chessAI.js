import { Chess } from 'chess.js';

// Piece values for evaluation
const pieceValues = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000
};

// Simplified piece-square tables for positional evaluation
const pawnEvalWhite = [
    [0,  0,  0,  0,  0,  0,  0,  0],
    [50, 50, 50, 50, 50, 50, 50, 50],
    [10, 10, 20, 30, 30, 20, 10, 10],
    [5,  5, 10, 25, 25, 10,  5,  5],
    [0,  0,  0, 20, 20,  0,  0,  0],
    [5, -5,-10,  0,  0,-10, -5,  5],
    [5, 10, 10,-20,-20, 10, 10,  5],
    [0,  0,  0,  0,  0,  0,  0,  0]
];

const knightEval = [
    [-50,-40,-30,-30,-30,-30,-40,-50],
    [-40,-20,  0,  0,  0,  0,-20,-40],
    [-30,  0, 10, 15, 15, 10,  0,-30],
    [-30,  5, 15, 20, 20, 15,  5,-30],
    [-30,  0, 15, 20, 20, 15,  0,-30],
    [-30,  5, 10, 15, 15, 10,  5,-30],
    [-40,-20,  0,  5,  5,  0,-20,-40],
    [-50,-40,-30,-30,-30,-30,-40,-50]
];

const bishopEvalWhite = [
    [ -20,-10,-10,-10,-10,-10,-10,-20],
    [ -10,  0,  0,  0,  0,  0,  0,-10],
    [ -10,  0,  5, 10, 10,  5,  0,-10],
    [ -10,  5,  5, 10, 10,  5,  5,-10],
    [ -10,  0, 10, 10, 10, 10,  0,-10],
    [ -10, 10, 10, 10, 10, 10, 10,-10],
    [ -10,  5,  0,  0,  0,  0,  5,-10],
    [ -20,-10,-10,-10,-10,-10,-10,-20]
];

const rookEvalWhite = [
    [  0,  0,  0,  0,  0,  0,  0,  0],
    [  5, 10, 10, 10, 10, 10, 10,  5],
    [ -5,  0,  0,  0,  0,  0,  0, -5],
    [ -5,  0,  0,  0,  0,  0,  0, -5],
    [ -5,  0,  0,  0,  0,  0,  0, -5],
    [ -5,  0,  0,  0,  0,  0,  0, -5],
    [ -5,  0,  0,  0,  0,  0,  0, -5],
    [  0,  0,  0,  5,  5,  0,  0,  0]
];

const evalPiece = (piece, x, y) => {
    if (piece === null) return 0;
    
    let val = pieceValues[piece.type];
    const isWhite = piece.color === 'w';
    const row = isWhite ? y : 7 - y;

    switch (piece.type) {
        case 'p': val += pawnEvalWhite[row][x]; break;
        case 'n': val += knightEval[row][x]; break;
        case 'b': val += bishopEvalWhite[row][x]; break;
        case 'r': val += rookEvalWhite[row][x]; break;
    }

    return isWhite ? val : -val;
};

// Evaluate the board state
export const evaluateBoard = (game) => {
    let totalEvaluation = 0;
    const board = game.board();
    for (let y = 0; y < 8; y++) {
        for (let x = 0; x < 8; x++) {
            totalEvaluation += evalPiece(board[y][x], x, y);
        }
    }
    return totalEvaluation;
};

// Quiescence Search to prevent horizon effect
const quiescenceSearch = (game, alpha, beta, isMaximizingPlayer) => {
    const standPat = evaluateBoard(game);
    if (isMaximizingPlayer) {
        if (standPat >= beta) return beta;
        if (alpha < standPat) alpha = standPat;
    } else {
        if (standPat <= alpha) return alpha;
        if (beta > standPat) beta = standPat;
    }

    const moves = game.moves();
    const captures = moves.filter(m => m.includes('x'));
    captures.sort((a, b) => {
        let scoreA = (a.includes('+') ? 50 : 0);
        let scoreB = (b.includes('+') ? 50 : 0);
        return scoreB - scoreA;
    });

    if (isMaximizingPlayer) {
        let bestVal = standPat;
        for (let move of captures) {
            game.move(move);
            const val = quiescenceSearch(game, alpha, beta, !isMaximizingPlayer);
            game.undo();
            bestVal = Math.max(bestVal, val);
            alpha = Math.max(alpha, bestVal);
            if (beta <= alpha) break;
        }
        return bestVal;
    } else {
        let bestVal = standPat;
        for (let move of captures) {
            game.move(move);
            const val = quiescenceSearch(game, alpha, beta, !isMaximizingPlayer);
            game.undo();
            bestVal = Math.min(bestVal, val);
            beta = Math.min(beta, bestVal);
            if (beta <= alpha) break;
        }
        return bestVal;
    }
};

// Minimax with Alpha-Beta Pruning
const minimax = (game, depth, alpha, beta, isMaximizingPlayer) => {
    if (depth === 0) {
        return quiescenceSearch(game, alpha, beta, isMaximizingPlayer);
    }
    if (game.isGameOver()) {
        if (game.isCheckmate()) return isMaximizingPlayer ? -100000 : 100000;
        return 0; // Draw
    }

    const moves = game.moves();
    // Move Ordering
    moves.sort((a, b) => {
        let scoreA = (a.includes('x') ? 100 : 0) + (a.includes('+') ? 50 : 0) + (a.includes('=') ? 200 : 0);
        let scoreB = (b.includes('x') ? 100 : 0) + (b.includes('+') ? 50 : 0) + (b.includes('=') ? 200 : 0);
        return scoreB - scoreA;
    });

    if (isMaximizingPlayer) {
        let bestVal = -Infinity;
        for (let move of moves) {
            game.move(move);
            const val = minimax(game, depth - 1, alpha, beta, !isMaximizingPlayer);
            game.undo();
            bestVal = Math.max(bestVal, val);
            alpha = Math.max(alpha, bestVal);
            if (beta <= alpha) break;
        }
        return bestVal;
    } else {
        let bestVal = Infinity;
        for (let move of moves) {
            game.move(move);
            const val = minimax(game, depth - 1, alpha, beta, !isMaximizingPlayer);
            game.undo();
            bestVal = Math.min(bestVal, val);
            beta = Math.min(beta, bestVal);
            if (beta <= alpha) break;
        }
        return bestVal;
    }
};

export const getBestMove = (gameData, depth = 3) => {
    const game = new Chess(gameData.fen());
    const moves = game.moves();
    let bestMove = null;
    let bestValue = game.turn() === 'w' ? -Infinity : Infinity;

    // Move Ordering at the root node
    moves.sort((a, b) => {
        let scoreA = (a.includes('x') ? 100 : 0) + (a.includes('+') ? 50 : 0) + (a.includes('=') ? 200 : 0);
        let scoreB = (b.includes('x') ? 100 : 0) + (b.includes('+') ? 50 : 0) + (b.includes('=') ? 200 : 0);
        return scoreB - scoreA + (Math.random() - 0.5);
    });

    for (let move of moves) {
        game.move(move);
        const boardValue = minimax(game, depth - 1, -Infinity, Infinity, game.turn() === 'w');
        game.undo();
        
        if (game.turn() === 'w') {
            if (boardValue > bestValue) {
                bestValue = boardValue;
                bestMove = move;
            }
        } else {
            if (boardValue < bestValue) {
                bestValue = boardValue;
                bestMove = move;
            }
        }
    }

    return bestMove || moves[0];
};
