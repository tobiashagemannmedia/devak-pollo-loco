let canvas;
let world;
let startScreen;
let keyboard = new Keyboard();

function drawStartScreen(){
    const ctx = canvas.getContext('2d');
    startScreen.draw(ctx);
}

function startGame() {
    // Prevent a second world from being created on another click
    canvas.removeEventListener('click', startGame);
    initLevel();
    world = new World(canvas, keyboard);

    console.log('My Character is', world.character);
}

function init() {
    canvas = document.getElementById('canvas');
    startScreen = new StartScreen();
    // Draw only after the image has loaded, otherwise the canvas stays empty
    startScreen.img.addEventListener('load', drawStartScreen);
    canvas.addEventListener('click', startGame);
};

window.addEventListener("keydown", (e) => {
    if (e.keyCode == 39) {
        keyboard.RIGHT = true;
    }

    if (e.keyCode == 37) {
        keyboard.LEFT = true;
    }

    if (e.keyCode == 32) {
        keyboard.SPACE = true;
    }

    if (e.keyCode == 68) {
        keyboard.D = true;
    }
    console.log(e);
})

window.addEventListener("keyup", (e) => {
    if (e.keyCode == 39) {
        keyboard.RIGHT = false;
    }

    if (e.keyCode == 37) {
        keyboard.LEFT = false;
    }

    if (e.keyCode == 32) {
        keyboard.SPACE = false;
    }

    if (e.keyCode == 68) {
        keyboard.D = false;
    }
    console.log(e);
})