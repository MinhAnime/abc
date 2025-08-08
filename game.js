const canvas = document.getElementById('pong');
const ctx = canvas.getContext('2d');

// Game objects
const paddleWidth = 12, paddleHeight = 80;
const ballSize = 14;
let playerY = (canvas.height - paddleHeight) / 2;
let aiY = (canvas.height - paddleHeight) / 2;
let playerScore = 0, aiScore = 0;

let ballX = canvas.width / 2 - ballSize / 2;
let ballY = canvas.height / 2 - ballSize / 2;
let ballSpeedX = 5 * (Math.random() < 0.5 ? 1 : -1);
let ballSpeedY = 4 * (Math.random() < 0.5 ? 1 : -1);

function drawRect(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
}

function drawCircle(x, y, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2, false);
    ctx.closePath();
    ctx.fill();
}

function drawText(text, x, y, color, size=32) {
    ctx.fillStyle = color;
    ctx.font = `${size}px Arial`;
    ctx.fillText(text, x, y);
}

function resetBall() {
    ballX = canvas.width / 2 - ballSize / 2;
    ballY = canvas.height / 2 - ballSize / 2;
    ballSpeedX = 5 * (Math.random() < 0.5 ? 1 : -1);
    ballSpeedY = 4 * (Math.random() < 0.5 ? 1 : -1);
}

function draw() {
    // Clear
    drawRect(0, 0, canvas.width, canvas.height, "#22223b");
    // Draw center line
    for (let i = 0; i < canvas.height; i += 30) {
        drawRect(canvas.width/2 - 2, i, 4, 18, "#fff2");
    }
    // Draw paddles
    drawRect(0, playerY, paddleWidth, paddleHeight, "#fff");
    drawRect(canvas.width - paddleWidth, aiY, paddleWidth, paddleHeight, "#fff");
    // Draw ball
    drawCircle(ballX + ballSize/2, ballY + ballSize/2, ballSize/2, "#f2b138");
    // Draw score
    drawText(playerScore, canvas.width/2 - 60, 40, "#fff", 36);
    drawText(aiScore, canvas.width/2 + 26, 40, "#fff", 36);
}

function update() {
    // Ball movement
    ballX += ballSpeedX;
    ballY += ballSpeedY;

    // Top and bottom collision
    if (ballY < 0) {
        ballY = 0;
        ballSpeedY *= -1;
    } else if (ballY + ballSize > canvas.height) {
        ballY = canvas.height - ballSize;
        ballSpeedY *= -1;
    }

    // Left paddle collision
    if (
        ballX <= paddleWidth &&
        ballY + ballSize > playerY &&
        ballY < playerY + paddleHeight
    ) {
        ballX = paddleWidth;
        ballSpeedX *= -1.1; // Slightly increase speed
        // Add some spin
        let deltaY = (ballY + ballSize/2) - (playerY + paddleHeight/2);
        ballSpeedY = deltaY * 0.2;
    }

    // Right paddle (AI) collision
    if (
        ballX + ballSize >= canvas.width - paddleWidth &&
        ballY + ballSize > aiY &&
        ballY < aiY + paddleHeight
    ) {
        ballX = canvas.width - paddleWidth - ballSize;
        ballSpeedX *= -1.1;
        let deltaY = (ballY + ballSize/2) - (aiY + paddleHeight/2);
        ballSpeedY = deltaY * 0.2;
    }

    // Score
    if (ballX < 0) {
        aiScore++;
        resetBall();
    }
    if (ballX + ballSize > canvas.width) {
        playerScore++;
        resetBall();
    }

    // AI movement (simple)
    let aiCenter = aiY + paddleHeight/2;
    if (aiCenter < ballY + ballSize/2 - 10) {
        aiY += Math.min(5, ballY + ballSize/2 - aiCenter);
    } else if (aiCenter > ballY + ballSize/2 + 10) {
        aiY -= Math.min(5, aiCenter - (ballY + ballSize/2));
    }
    // Clamp AI paddle within bounds
    aiY = Math.max(0, Math.min(canvas.height - paddleHeight, aiY));
}

canvas.addEventListener('mousemove', function(evt) {
    let rect = canvas.getBoundingClientRect();
    let mouseY = evt.clientY - rect.top;
    playerY = mouseY - paddleHeight / 2;
    // Clamp to canvas
    playerY = Math.max(0, Math.min(canvas.height - paddleHeight, playerY));
});

function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

gameLoop();