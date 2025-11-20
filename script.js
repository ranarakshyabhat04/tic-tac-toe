/* --- Game Constants & State --- */
const statusDisplay = document.querySelector('.game-status');
const cells = document.querySelectorAll('.cell');
const restartBtn = document.querySelector('.game-restart');
const pvcBtn = document.getElementById('pvcBtn');
const pvpBtn = document.getElementById('pvpBtn');

let gameActive = true;
let currentPlayer = "X"; // X is always the Human/Player 1
let gameState = ["", "", "", "", "", "", "", "", ""];
let isVsComputer = true; // Default mode
let isComputerThinking = false;

const winningConditions = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
    [0, 4, 8], [2, 4, 6]             // Diagonals
];

/* --- Game Messages --- */
const winningMessage = () => `Player ${currentPlayer} has won!`;
const drawMessage = () => `Game ended in a draw!`;
const currentPlayerTurn = () => `It's ${currentPlayer}'s turn`;
const computerTurnMsg = () => `Computer is thinking...`;

statusDisplay.innerText = currentPlayerTurn();

/* --- Core Game Logic --- */
function handleCellClick(clickedCellEvent) {
    const clickedCell = clickedCellEvent.target;
    const clickedCellIndex = parseInt(clickedCell.getAttribute('data-index'));

    // Ignore if cell taken, game over, or computer is thinking
    if (gameState[clickedCellIndex] !== "" || !gameActive || isComputerThinking) {
        return;
    }

    handleCellPlayed(clickedCell, clickedCellIndex);
    handleResultValidation();
}

function handleCellPlayed(clickedCell, clickedCellIndex) {
    gameState[clickedCellIndex] = currentPlayer;
    // Add span for animation
    clickedCell.innerHTML = `<span>${currentPlayer}</span>`;
    clickedCell.classList.add(currentPlayer.toLowerCase());
    clickedCell.classList.add('taken');
}

function handleResultValidation() {
    let roundWon = false;
    for (let i = 0; i < winningConditions.length; i++) {
        const [a, b, c] = winningConditions[i];
        if (gameState[a] === '' || gameState[b] === '' || gameState[c] === '') continue;
        if (gameState[a] === gameState[b] && gameState[b] === gameState[c]) {
            roundWon = true;
            break;
        }
    }

    if (roundWon) {
        statusDisplay.innerText = winningMessage();
        gameActive = false;
        return;
    }

    if (!gameState.includes("")) {
        statusDisplay.innerText = drawMessage();
        gameActive = false;
        return;
    }

    handlePlayerChange();
}

function handlePlayerChange() {
    currentPlayer = currentPlayer === "X" ? "O" : "X";
    
    if (isVsComputer && currentPlayer === "O") {
        // Computer's turn
        statusDisplay.innerText = computerTurnMsg();
        isComputerThinking = true;
        // Small delay to make it feel like thinking
        setTimeout(makeComputerMove, 600);
    } else {
        statusDisplay.innerText = currentPlayerTurn();
        isComputerThinking = false;
    }
}

/* --- Artificial Intelligence (Minimax) --- */
function makeComputerMove() {
    if (!gameActive) return;

    // Find the best move index
    let bestScore = -Infinity;
    let move;

    // Loop through all spots to find the best one
    for (let i = 0; i < 9; i++) {
        if (gameState[i] === "") {
            gameState[i] = "O"; // Try the move
            let score = minimax(gameState, 0, false);
            gameState[i] = ""; // Undo the move
            if (score > bestScore) {
                bestScore = score;
                move = i;
            }
        }
    }

    // Execute the move
    const cell = cells[move];
    handleCellPlayed(cell, move);
    handleResultValidation();
}

// Minimax Algorithm: Returns +10 if O wins, -10 if X wins, 0 for draw
function minimax(board, depth, isMaximizing) {
    let result = checkWinner(board);
    if (result !== null) return result;

    if (isMaximizing) {
        let bestScore = -Infinity;
        for (let i = 0; i < 9; i++) {
            if (board[i] === "") {
                board[i] = "O";
                let score = minimax(board, depth + 1, false);
                board[i] = "";
                bestScore = Math.max(score, bestScore);
            }
        }
        return bestScore;
    } else {
        let bestScore = Infinity;
        for (let i = 0; i < 9; i++) {
            if (board[i] === "") {
                board[i] = "X";
                let score = minimax(board, depth + 1, true);
                board[i] = "";
                bestScore = Math.min(score, bestScore);
            }
        }
        return bestScore;
    }
}

// Helper for Minimax to check board state without modifying UI
function checkWinner(board) {
    for (let condition of winningConditions) {
        const [a, b, c] = condition;
        if (board[a] && board[a] === board[b] && board[b] === board[c]) {
            return board[a] === "O" ? 10 : -10;
        }
    }
    if (!board.includes("")) return 0; // Draw
    return null; // Keep playing
}

/* --- Restart & Mode Switching --- */
function handleRestartGame() {
    gameActive = true;
    currentPlayer = "X";
    gameState = ["", "", "", "", "", "", "", "", ""];
    isComputerThinking = false;
    statusDisplay.innerText = currentPlayerTurn();
    cells.forEach(cell => {
        cell.innerHTML = "";
        cell.classList.remove('x', 'o', 'taken');
    });
}

function setMode(mode) {
    isVsComputer = mode === 'pvc';
    if (isVsComputer) {
        pvcBtn.classList.add('active');
        pvpBtn.classList.remove('active');
    } else {
        pvpBtn.classList.add('active');
        pvcBtn.classList.remove('active');
    }
    handleRestartGame();
}

// Event Listeners
cells.forEach(cell => cell.addEventListener('click', handleCellClick));
restartBtn.addEventListener('click', handleRestartGame);

pvcBtn.addEventListener('click', () => setMode('pvc'));
pvpBtn.addEventListener('click', () => setMode('pvp'));