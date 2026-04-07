const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('highScore');
const finalScoreElement = document.getElementById('finalScore');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const restartBtn = document.getElementById('restartBtn');
const playAgainBtn = document.getElementById('playAgainBtn');
const backToHomeBtn = document.getElementById('backToHomeBtn');
const gameOverModal = document.getElementById('gameOverModal');
const speedSlider = document.getElementById('speedSlider');
const speedValue = document.getElementById('speedValue');

const gridSize = 20;
const tileCount = canvas.width / gridSize;

let snake = [];
let food = {};
let dx = 0;
let dy = 0;
let score = 0;
let highScore = localStorage.getItem('snakeHighScore') || 0;
let gameLoop = null;
let isGameRunning = false;
let isPaused = false;
let baseSpeed = 150;
let currentSpeed = baseSpeed;

const speedLevels = {
    1: { name: '极慢', ms: 300 },
    2: { name: '很慢', ms: 250 },
    3: { name: '慢速', ms: 200 },
    4: { name: '较慢', ms: 175 },
    5: { name: '中速', ms: 150 },
    6: { name: '较快', ms: 125 },
    7: { name: '快速', ms: 100 },
    8: { name: '很快', ms: 80 },
    9: { name: '极快', ms: 60 },
    10: { name: '极速', ms: 40 }
};

highScoreElement.textContent = highScore;

function initGame() {
    snake = [
        { x: 10, y: 10 },
        { x: 9, y: 10 },
        { x: 8, y: 10 }
    ];
    dx = gridSize;
    dy = 0;
    score = 0;
    const speedLevel = parseInt(speedSlider.value);
    baseSpeed = speedLevels[speedLevel].ms;
    currentSpeed = baseSpeed;
    scoreElement.textContent = score;
    generateFood();
}

function updateSpeedDisplay() {
    const level = parseInt(speedSlider.value);
    speedValue.textContent = speedLevels[level].name;
}

function handleSpeedChange() {
    updateSpeedDisplay();
    if (isGameRunning) {
        const level = parseInt(speedSlider.value);
        currentSpeed = speedLevels[level].ms;
        clearInterval(gameLoop);
        gameLoop = setInterval(gameStep, currentSpeed);
    }
}

function generateFood() {
    food = {
        x: Math.floor(Math.random() * tileCount),
        y: Math.floor(Math.random() * tileCount)
    };
    
    for (let segment of snake) {
        if (segment.x === food.x && segment.y === food.y) {
            generateFood();
            return;
        }
    }
}

function drawGame() {
    ctx.fillStyle = '#111';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.fillStyle = '#ff6b6b';
    ctx.beginPath();
    ctx.arc(
        food.x * gridSize + gridSize / 2,
        food.y * gridSize + gridSize / 2,
        gridSize / 2 - 2,
        0,
        Math.PI * 2
    );
    ctx.fill();
    
    snake.forEach((segment, index) => {
        if (index === 0) {
            const gradient = ctx.createLinearGradient(
                segment.x * gridSize,
                segment.y * gridSize,
                (segment.x + 1) * gridSize,
                (segment.y + 1) * gridSize
            );
            gradient.addColorStop(0, '#4ecdc4');
            gradient.addColorStop(1, '#44a3aa');
            ctx.fillStyle = gradient;
        } else {
            const gradient = ctx.createLinearGradient(
                segment.x * gridSize,
                segment.y * gridSize,
                (segment.x + 1) * gridSize,
                (segment.y + 1) * gridSize
            );
            gradient.addColorStop(0, '#26de81');
            gradient.addColorStop(1, '#20bf6b');
            ctx.fillStyle = gradient;
        }
        
        ctx.fillRect(
            segment.x * gridSize + 1,
            segment.y * gridSize + 1,
            gridSize - 2,
            gridSize - 2
        );
        
        if (index === 0) {
            ctx.fillStyle = '#fff';
            ctx.beginPath();
            ctx.arc(
                segment.x * gridSize + gridSize / 3,
                segment.y * gridSize + gridSize / 3,
                2,
                0,
                Math.PI * 2
            );
            ctx.arc(
                segment.x * gridSize + gridSize * 2 / 3,
                segment.y * gridSize + gridSize / 3,
                2,
                0,
                Math.PI * 2
            );
            ctx.fill();
        }
    });
}

function updateGame() {
    if (isPaused) return;
    
    const head = { x: snake[0].x + dx / gridSize, y: snake[0].y + dy / gridSize };
    
    if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
        gameOver();
        return;
    }
    
    for (let segment of snake) {
        if (head.x === segment.x && head.y === segment.y) {
            gameOver();
            return;
        }
    }
    
    snake.unshift(head);
    
    if (head.x === food.x && head.y === food.y) {
        score += 10;
        scoreElement.textContent = score;
        
        if (score > highScore) {
            highScore = score;
            highScoreElement.textContent = highScore;
            localStorage.setItem('snakeHighScore', highScore);
        }
        
        generateFood();
    } else {
        snake.pop();
    }
}

function gameStep() {
    updateGame();
    drawGame();
}

function gameOver() {
    isGameRunning = false;
    clearInterval(gameLoop);
    finalScoreElement.textContent = score;
    gameOverModal.classList.remove('hidden');
    startBtn.disabled = false;
    pauseBtn.disabled = true;
}

function startGame() {
    if (isGameRunning) return;
    
    initGame();
    isGameRunning = true;
    isPaused = false;
    startBtn.disabled = true;
    pauseBtn.disabled = false;
    pauseBtn.textContent = '暂停';
    gameOverModal.classList.add('hidden');
    
    gameLoop = setInterval(gameStep, currentSpeed);
}

function togglePause() {
    if (!isGameRunning) return;
    
    isPaused = !isPaused;
    pauseBtn.textContent = isPaused ? '继续' : '暂停';
    
    if (!isPaused) {
        drawGame();
    }
}

function restartGame() {
    isGameRunning = false;
    isPaused = false;
    clearInterval(gameLoop);
    gameOverModal.classList.add('hidden');
    startBtn.disabled = false;
    pauseBtn.disabled = true;
    pauseBtn.textContent = '暂停';
    
    ctx.fillStyle = '#111';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    score = 0;
    scoreElement.textContent = score;
    
    initGame();
    drawGame();
}

function backToHome() {
    isGameRunning = false;
    isPaused = false;
    clearInterval(gameLoop);
    gameOverModal.classList.add('hidden');
    startBtn.disabled = false;
    pauseBtn.disabled = true;
    pauseBtn.textContent = '暂停';
    
    ctx.fillStyle = '#111';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    score = 0;
    scoreElement.textContent = score;
    
    initGame();
    drawGame();
}

function handleKeyDown(e) {
    if (!isGameRunning || isPaused) {
        if (e.code === 'Space' && isGameRunning) {
            e.preventDefault();
            togglePause();
        }
        return;
    }
    
    const goingUp = dy === -gridSize;
    const goingDown = dy === gridSize;
    const goingRight = dx === gridSize;
    const goingLeft = dx === -gridSize;
    
    switch(e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
            e.preventDefault();
            if (!goingDown) {
                dx = 0;
                dy = -gridSize;
            }
            break;
        case 'ArrowDown':
        case 's':
        case 'S':
            e.preventDefault();
            if (!goingUp) {
                dx = 0;
                dy = gridSize;
            }
            break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
            e.preventDefault();
            if (!goingRight) {
                dx = -gridSize;
                dy = 0;
            }
            break;
        case 'ArrowRight':
        case 'd':
        case 'D':
            e.preventDefault();
            if (!goingLeft) {
                dx = gridSize;
                dy = 0;
            }
            break;
        case ' ':
            e.preventDefault();
            togglePause();
            break;
    }
}

startBtn.addEventListener('click', startGame);
pauseBtn.addEventListener('click', togglePause);
restartBtn.addEventListener('click', restartGame);
playAgainBtn.addEventListener('click', startGame);
backToHomeBtn.addEventListener('click', backToHome);
speedSlider.addEventListener('input', handleSpeedChange);
document.addEventListener('keydown', handleKeyDown);

updateSpeedDisplay();
initGame();
drawGame();
