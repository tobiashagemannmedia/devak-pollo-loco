let canvas;
let world;
let startScreen;
let keyboard = new Keyboard();

function drawStartScreen() {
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
    document.getElementById('fullscreenBtn').addEventListener('click', toggleFullscreen);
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

let intervalIds = [];
function setStoppableInterval(fn, time){
    let id = setInterval(fn, time);
    intervalIds.push(id);
};
let i = 1;

function stopGame() {
    // Prevent a second world from being created on another click
    canvas.removeEventListener('click', startGame);
    initLevel();
    world = new World(canvas, keyboard);
    intervalIds.forEach(clearInterval);
    console.log('My Character is', world.character);
}

/* Switch between fullscreen and normal mode */
function toggleFullscreen(event) {
    // Remove focus, otherwise pressing Space (jump) would trigger the button again
    event.currentTarget.blur();
    const isFullscreen = document.fullscreenElement || document.webkitFullscreenElement;
    if (isFullscreen) {
        closeFullscreen();
    } else {
        openFullscreen();
    }
}

/* View in fullscreen */
function openFullscreen() {
    const elem = document.getElementById("fullscreen");
    if (elem.requestFullscreen) {
        elem.requestFullscreen();
    } else if (elem.webkitRequestFullscreen) {
        elem.webkitRequestFullscreen();
    } else if (elem.msRequestFullscreen) {
        elem.msRequestFullscreen();
    }
}

/* Close fullscreen */
function closeFullscreen() {
  if (document.exitFullscreen) {
    document.exitFullscreen();
  } else if (document.webkitExitFullscreen) { /* Safari */
    document.webkitExitFullscreen();
  } else if (document.msExitFullscreen) { /* IE11 */
    document.msExitFullscreen();
  }
}
