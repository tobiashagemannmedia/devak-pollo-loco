let canvas;
let world;
let startScreen;
let keyboard = new Keyboard();

function drawStartScreen() {
    const ctx = canvas.getContext('2d');
    startScreen.draw(ctx);
}

function startGame() {
    // Enter on a focused start button fires click and keydown, so only start once
    if (world) {
        return;
    }
    // Hide the start button so no second world can be created
    document.getElementById('startBtn').classList.add('d-none');
    initLevel();
    world = new World(canvas, keyboard);

    console.log('My Character is', world.character);
}

function init() {
    canvas = document.getElementById('canvas');
    startScreen = new StartScreen();
    // Draw only after the image has loaded, otherwise the canvas stays empty
    startScreen.img.addEventListener('load', drawStartScreen);
    document.getElementById('startBtn').addEventListener('click', startGame);
    window.addEventListener('keydown', handleStartKey);
    document.getElementById('soundBtn').addEventListener('click', toggleSound);
    document.getElementById('fullscreenBtn').addEventListener('click', toggleFullscreen);
    updateSoundButton();
    initTouchControls();
};

/**
 * Starts the game with Enter or Space, as long as it is not running yet.
 * @param {KeyboardEvent} event
 */
function handleStartKey(event) {
    if (world) {
        return;
    }
    if (event.key === 'Enter' || event.code === 'Space') {
        // Space would scroll the page otherwise
        event.preventDefault();
        startGame();
    }
}

/* ---------- Touch controls ---------- */
function initTouchControls() {
    const touchButtons = document.querySelectorAll('.touch-btn');
    for (const button of touchButtons) {
        // Pointer events work for finger, mouse and pen alike
        button.addEventListener('pointerdown', handleTouchStart);
        button.addEventListener('pointerup', handleTouchEnd);
        button.addEventListener('pointercancel', handleTouchEnd);
        // Release the key when the finger / mouse slides off the button
        button.addEventListener('pointerleave', handleTouchEnd);
        // No long-press menu on Android
        button.addEventListener('contextmenu', preventDefaultAction);
    }
}

/**
 * Sets the keyboard flag stored in data-key, e.g. data-key="LEFT" -> keyboard.LEFT = true
 * @param {PointerEvent} event
 */
function handleTouchStart(event) {
    // Prevent text selection and focus while tapping
    event.preventDefault();
    keyboard[event.currentTarget.dataset.key] = true;
}

function handleTouchEnd(event) {
    keyboard[event.currentTarget.dataset.key] = false;
}

function preventDefaultAction(event) {
    event.preventDefault();
}

/* ---------- Sound ---------- */
let isMuted = loadMuteState();
const allSounds = [];

function loadMuteState() {
    try {
        return JSON.parse(localStorage.getItem('isMuted') || 'false');
    } catch (error) {
        return false;
    }
}

/**
 * Creates an Audio object that respects the current mute state.
 * Use this for every sound in the game, e.g. createSound('assets/audio/jump.mp3')
 * @param {string} path
 * @returns {HTMLAudioElement}
 */
function createSound(path) {
    const sound = new Audio(path);
    sound.muted = isMuted;
    allSounds.push(sound);
    return sound;
}

/**
 * Plays a sound from the beginning, even if it is still running.
 * Use this for short one-shot effects like jump or throw.
 * @param {HTMLAudioElement} sound
 */
function playSound(sound) {
    sound.currentTime = 0;
    sound.play();
}

function applyMuteState(sound) {
    sound.muted = isMuted;
}

function toggleSound(event) {
    // Remove focus, otherwise pressing Space (jump) would trigger the button again
    event.currentTarget.blur();
    isMuted = !isMuted;
    localStorage.setItem('isMuted', JSON.stringify(isMuted));
    allSounds.forEach(applyMuteState);
    updateSoundButton();
}

function updateSoundButton() {
    document.getElementById('soundBtn').classList.toggle('muted', isMuted);
}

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
    // Stop everything of the old world first, otherwise the new world's intervals would be cleared too
    intervalIds.forEach(clearInterval);
    intervalIds = [];
    stopAllSounds();
    initLevel();
    world = new World(canvas, keyboard);
    console.log('My Character is', world.character);
}

/**
 * Stops all sounds and forgets them, so the new world starts with fresh sounds only.
 */
function stopAllSounds() {
    allSounds.forEach(stopSound);
    allSounds.length = 0;
}

function stopSound(sound) {
    sound.pause();
    sound.currentTime = 0;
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
