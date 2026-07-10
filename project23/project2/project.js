const GRID_SIZE = 4;
let grid = [];
let score = 0;
let bestScore = 0;
let isGameOver = false;

const gridContainer = document.getElementById('grid-container');
const scoreEl = document.getElementById('score');
const bestScoreEl = document.getElementById('best-score');
const gameMessage = document.getElementById('game-message');
const messageText = document.getElementById('message-text');

function initGame() {
  grid = Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(0));
  score = 0;
  isGameOver = false;
  gameMessage.classList.add('hidden');
  bestScore = Number(localStorage.getItem('best2048') || 0);
  createBackgroundGrid();
  addRandomTile();
  addRandomTile();
  updateBoard();
  updateScore();
}

function createBackgroundGrid() {
  gridContainer.innerHTML = '';
  for (let i = 0; i < GRID_SIZE * GRID_SIZE; i++) {
    const cell = document.createElement('div');
    cell.classList.add('grid-cell');
    gridContainer.appendChild(cell);
  }
}

function addRandomTile() {
  const emptyCells = [];
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      if (grid[r][c] === 0) emptyCells.push({ r, c });
    }
  }
  if (emptyCells.length === 0) return;
  const { r, c } = emptyCells[Math.floor(Math.random() * emptyCells.length)];
  grid[r][c] = Math.random() < 0.9 ? 2 : 4;
}

function updateBoard(mergedPositions = [], newPosition = null) {
  document.querySelectorAll('.tile').forEach(tile => tile.remove());
  const containerWidth = gridContainer.clientWidth;
  const gap = 8;
  const cellSize = (containerWidth - gap * (GRID_SIZE + 1)) / GRID_SIZE;

  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      const value = grid[r][c];
      if (value === 0) continue;

      const tile = document.createElement('div');
      tile.classList.add('tile', `tile-${value}`);
      tile.textContent = value;

      const top = gap + r * (cellSize + gap);
      const left = gap + c * (cellSize + gap);
      tile.style.top = `${top}px`;
      tile.style.left = `${left}px`;
      tile.style.width = `${cellSize}px`;
      tile.style.height = `${cellSize}px`;

      if (newPosition && newPosition.r === r && newPosition.c === c) tile.classList.add('tile-new');
      if (mergedPositions.some(pos => pos.r === r && pos.c === c)) tile.classList.add('tile-merged');

      gridContainer.appendChild(tile);
    }
  }
}

function updateScore() {
  scoreEl.textContent = score;
  if (score > bestScore) {
    bestScore = score;
    localStorage.setItem('best2048', bestScore);
  }
  bestScoreEl.textContent = bestScore;
}

function slideRowLeft(row) {
  const filtered = row.filter(val => val !== 0);
  const merged = [];
  let moved = false;
  let gainedScore = 0;

  for (let i = 0; i < filtered.length; i++) {
    if (filtered[i] === filtered[i + 1]) {
      const mergedValue = filtered[i] * 2;
      merged.push(mergedValue);
      gainedScore += mergedValue;
      i++;
    } else {
      merged.push(filtered[i]);
    }
  }

  while (merged.length < GRID_SIZE) merged.push(0);
  for (let i = 0; i < GRID_SIZE; i++) if (row[i] !== merged[i]) moved = true;

  return { row: merged, moved, gainedScore };
}

function rotateGridClockwise(g) {
  const newGrid = Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(0));
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      newGrid[c][GRID_SIZE - 1 - r] = g[r][c];
    }
  }
  return newGrid;
}

function move(direction) {
  if (isGameOver) return;

  let rotations = 0;
  if (direction === 'up') rotations = 3;
  else if (direction === 'right') rotations = 2;
  else if (direction === 'down') rotations = 1;

  let workingGrid = grid;
  for (let i = 0; i < rotations; i++) workingGrid = rotateGridClockwise(workingGrid);

  let totalMoved = false;
  let totalGainedScore = 0;
  const newRows = [];

  for (let r = 0; r < GRID_SIZE; r++) {
    const { row, moved, gainedScore } = slideRowLeft(workingGrid[r]);
    newRows.push(row);
    if (moved) totalMoved = true;
    totalGainedScore += gainedScore;
  }

  let resultGrid = newRows;
  const rotationsBack = (4 - rotations) % 4;
  for (let i = 0; i < rotationsBack; i++) resultGrid = rotateGridClockwise(resultGrid);

  if (totalMoved) {
    grid = resultGrid;
    score += totalGainedScore;
    addRandomTile();
    updateBoard();
    updateScore();
    checkGameState();
  }
}

function checkGameState() {
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      if (grid[r][c] === 2048) {
        showMessage('You Win! 🎉');
        isGameOver = true;
        return;
      }
    }
  }
  if (!hasMovesLeft()) {
    showMessage('Game Over!');
    isGameOver = true;
  }
}

function hasMovesLeft() {
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      if (grid[r][c] === 0) return true;
      if (c < GRID_SIZE - 1 && grid[r][c] === grid[r][c + 1]) return true;
      if (r < GRID_SIZE - 1 && grid[r][c] === grid[r + 1][c]) return true;
    }
  }
  return false;
}

function showMessage(text) {
  messageText.textContent = text;
  gameMessage.classList.remove('hidden');
}

document.addEventListener('keydown', (e) => {
  const keyMap = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' };
  if (keyMap[e.key]) {
    e.preventDefault();
    move(keyMap[e.key]);
  }
});

let touchStartX = 0;
let touchStartY = 0;

gridContainer.addEventListener('touchstart', (e) => {
  touchStartX = e.touches[0].clientX;
  touchStartY = e.touches[0].clientY;
});

gridContainer.addEventListener('touchend', (e) => {
  const touchEndX = e.changedTouches[0].clientX;
  const touchEndY = e.changedTouches[0].clientY;
  const diffX = touchEndX - touchStartX;
  const diffY = touchEndY - touchStartY;

  if (Math.abs(diffX) > Math.abs(diffY)) {
    if (Math.abs(diffX) > 30) move(diffX > 0 ? 'right' : 'left');
  } else {
    if (Math.abs(diffY) > 30) move(diffY > 0 ? 'down' : 'up');
  }
});

document.getElementById('new-game-btn').addEventListener('click', initGame);
document.getElementById('try-again-btn').addEventListener('click', initGame);
window.addEventListener('resize', () => updateBoard());

initGame();