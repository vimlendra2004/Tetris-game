const grid = document.querySelector(".grid");
let squares = Array.from(document.querySelectorAll('.grid div'));
const score = document.getElementById("score");
const startBtn = document.getElementById("start-button");
const btnImg = document.getElementById("btnImg");
const restartBtn = document.getElementById("restart-button");
let count = 0;
const width = 10;

// arrow buttons
const leftBtn = document.getElementById("left");
const rightBtn = document.getElementById("right");
const downBtn = document.getElementById("down");
const rotateBtn = document.getElementById("rotate");

// colours
const colour = ['#FF3353', '#A03EFF', '#33FFD1', '#FFE833', '#15e915'];

// shapes
const lshape = [
    [1, width+1, width*2+1, 2],
    [width, width+1, width+2, width*2+2],
    [1, width+1, width*2+1, width*2],
    [width, width*2, width*2+1, width*2+2]
];

const zshape = [
    [width+1, width+2, width*2 , width*2+1],
    [0, width, width+1, width*2+1],
    [width+1, width+2, width*2 , width*2+1],
    [0, width, width+1, width*2+1],
];

const tshape = [
    [1, width,width+1,width+2],
    [1, width+1, width+2, width*2+1],
    [width, width+1, width+2,width*2+1],
    [1, width, width+1, width*2+1]
];

const oshape = [
    [0, 1, width, width+1],
    [0, 1, width, width+1],
    [0, 1, width, width+1],
    [0, 1, width, width+1]
];

const ishape = [
    [1, width+1, width*2+1, width*3+1],
    [width, width+1, width+2, width+3],
    [1, width+1, width*2+1, width*3+1],
    [width, width+1, width+2, width+3],
];

const theShapes = [lshape, zshape, oshape, tshape, ishape];

let currentPosition = 4;
let currentRotation = 0;
let random = Math.floor(Math.random() * theShapes.length);
let currentShape = theShapes[random][currentRotation];

// ✅ Sentinel row at bottom
for (let i = 0; i < width; i++) {
    squares[squares.length - width + i].classList.add("freeze");
}

// draw the shape
function draw(){
    currentShape.forEach(index => {
        squares[currentPosition + index].style.background = colour[random];
    });
}

// erase the shape
function erase(){
    currentShape.forEach(index => {
        squares[currentPosition + index].style.background = '';
    });
}

// move down
function moveDown(){
    erase();
    currentPosition += width;
    draw();
    stop();
}

let timer = setInterval(moveDown, 1000);

// stop the shape
function stop() {
    if (currentShape.some(index => squares[currentPosition + index + width].classList.contains('freeze'))) {
        currentShape.forEach(index => squares[currentPosition + index].classList.add('freeze'));
        addScore();

        // new block
        random = Math.floor(Math.random() * theShapes.length);
        currentRotation = 0;
        currentShape = theShapes[random][currentRotation];
        currentPosition = 4;

        if (currentShape.some(index => squares[currentPosition + index].classList.contains('freeze'))) {
            gameOver();
            return;
        }

        draw();
    }
}

// Game Over
function gameOver() {
    score.innerHTML = "Game Over";
    clearInterval(timer);
    timer = null;
}

// controls
function control(e){
    if(e.keyCode === 37) moveLeft();
    else if(e.keyCode === 39) moveRight();
    else if(e.keyCode === 40) moveDown();
    else if(e.keyCode === 32) rotate();
}
window.addEventListener("keydown", control);

// phone buttons
leftBtn.addEventListener("click", moveLeft);
rightBtn.addEventListener("click", moveRight);
downBtn.addEventListener("click", moveDown);
rotateBtn.addEventListener("click", rotate);

// move left
function moveLeft(){
    erase();
    const isLeftEdge = currentShape.some(index => (currentPosition + index) % width === 0);
    const isBlocked = currentShape.some(index => squares[currentPosition + index - 1].classList.contains('freeze'));
    if (!isLeftEdge && !isBlocked) currentPosition--;
    draw();
}

// move right
function moveRight(){
    erase();
    const isRightEdge = currentShape.some(index => (currentPosition + index) % width === width - 1);
    const isBlocked = currentShape.some(index => squares[currentPosition + index + 1].classList.contains('freeze'));
    if (!isRightEdge && !isBlocked) currentPosition++;
    draw();
}

// rotate
function rotate(){
    erase();
    let nextRotation = (currentRotation + 1) % 4;
    let nextShape = theShapes[random][nextRotation];

    const isBlocked = nextShape.some(index => {
        const pos = currentPosition + index;
        return (
            pos < 0 ||
            pos >= squares.length ||
            squares[pos].classList.contains('freeze') ||
            (pos % width === 0 && index % width !== 0) || // left wall
            (pos % width === width - 1 && index % width !== width - 1) // right wall
        );
    });

    if (!isBlocked) {
        currentRotation = nextRotation;
        currentShape = nextShape;
    }
    draw();
}

// pause / play
function pause(){
    if(timer){
        clearInterval(timer);
        timer = null;
        btnImg.src = 'play.png';
    } else {
        draw();
        timer = setInterval(moveDown, 1000);
        btnImg.src = 'pause.png';
    }
}
startBtn.addEventListener("click", pause);

// add Score
function addScore(){
    for(let i = 0; i < squares.length - width; i += width){
        const row = Array.from({length: width}, (_, j) => i + j);
        if(row.every(index => squares[index].classList.contains("freeze"))){
            count += 10;
            score.textContent = `score: ${count}`;
            row.forEach(index => {
                squares[index].classList.remove("freeze");
                squares[index].style.background = '';
            });

            const removed = squares.splice(i, width);
            squares = removed.concat(squares);
            squares.forEach(square => grid.appendChild(square));
        }
    }
}

// Restart
restartBtn.addEventListener("click", restartGame);

function restartGame() {
    clearInterval(timer);
    timer = null;

    squares.forEach(square => {
        square.classList.remove("freeze");
        square.style.background = '';
    });

    for (let i = 0; i < width; i++) {
        squares[squares.length - width + i].classList.add("freeze");
    }

    count = 0;
    score.textContent = "score: 0";
    currentPosition = 4;
    currentRotation = 0;
    random = Math.floor(Math.random() * theShapes.length);
    currentShape = theShapes[random][currentRotation];

    if (currentShape.some(index => squares[currentPosition + index].classList.contains('freeze'))) {
        gameOver();
        return;
    }

    draw();
    timer = setInterval(moveDown, 1000);
    btnImg.src = "pause.png";
}
