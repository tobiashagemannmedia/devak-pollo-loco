let canvas;
let world;
let startScreen;
let intervalIds = [];
/** While true, all game intervals skip their work, e.g. while the info dialog is open. */
let isGamePaused = false;
const keyboard = new Keyboard();

/** Maps KeyboardEvent.code to the matching flag in the Keyboard class. */
const keyMap = {
    ArrowLeft: 'LEFT',
    ArrowRight: 'RIGHT',
    Space: 'SPACE',
    KeyD: 'D'
};

window.addEventListener('load', init);


/**
 * Sets up the start screen and all buttons and listeners once the page has loaded.
 */
function init() {
    canvas = document.getElementById('canvas');
    startScreen = new StartScreen();
    // Draw only after the image has loaded, otherwise the canvas stays empty
    startScreen.img.addEventListener('load', drawStartScreen);
    initButtons();
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    updateSoundButton();
    initTouchControls();
}


/**
 * Connects all buttons and the info dialog with their functions.
 */
function initButtons() {
    document.getElementById('startBtn').addEventListener('click', startGame);
    document.getElementById('soundBtn').addEventListener('click', toggleSound);
    document.getElementById('fullscreenBtn').addEventListener('click', toggleFullscreen);
    document.getElementById('restartBtn').addEventListener('click', restartGame);
    document.getElementById('homeBtn').addEventListener('click', goHome);
    document.getElementById('infoBtn').addEventListener('click', openInfoDialog);
    document.getElementById('closeDialogBtn').addEventListener('click', closeInfoDialog);
    document.getElementById('infoDialog').addEventListener('click', handleDialogClick);
    document.getElementById('infoDialog').addEventListener('close', resumeGame);
}


/**
 * Draws the start image on the canvas.
 */
function drawStartScreen() {
    const ctx = canvas.getContext('2d');
    startScreen.draw(ctx);
}


/**
 * Creates the level and the world. Runs only once, even if Enter fires click and keydown.
 */
function startGame() {
    if (world) {
        return;
    }
    document.getElementById('startBtn').classList.add('d-none');
    initLevel();
    world = new World(canvas, keyboard);
}


/**
 * Starts a new game from the end screen, without reloading the page.
 */
function restartGame() {
    stopGame();
    hideEndScreen();
    initLevel();
    world = new World(canvas, keyboard);
}


/**
 * Leaves the game and shows the start screen again.
 * world is reset, so Enter / Space and the start button can start a new game.
 */
function goHome() {
    stopGame();
    hideEndScreen();
    world = undefined;
    document.getElementById('startBtn').classList.remove('d-none');
    drawStartScreen();
}


/**
 * Stops everything of the running world: intervals, sounds, draw loop and pressed keys.
 * Must run before a new world is created, otherwise its intervals would be cleared too.
 */
function stopGame() {
    stopAllIntervals();
    stopAllSounds();
    world.stopDrawing();
    resetKeyboard();
}


/**
 * Stops the game and shows the win or lose screen with the Restart and Home buttons.
 * @param {boolean} hasWon - True if the boss is dead, false if Pepe is dead.
 */
function showEndScreen(hasWon) {
    stopGame();
    playSound(createSound(hasWon ? 'assets/audio/win.m4a' : 'assets/audio/lose.m4a'));
    document.getElementById('winImg').classList.toggle('d-none', !hasWon);
    document.getElementById('loseImg').classList.toggle('d-none', hasWon);
    document.getElementById('endScreen').classList.remove('d-none');
}


/**
 * Hides the end screen.
 */
function hideEndScreen() {
    document.getElementById('endScreen').classList.add('d-none');
}


/* ---------- Keyboard ---------- */

/**
 * Marks a game key as pressed and starts the game with Enter or Space,
 * but not while the info dialog is open.
 * @param {KeyboardEvent} event
 */
function handleKeyDown(event) {
    setKey(event.code, true);
    if (!world && !isInfoDialogOpen() && (event.key === 'Enter' || event.code === 'Space')) {
        // Space would scroll the page otherwise
        event.preventDefault();
        startGame();
    }
}


/**
 * Marks a game key as released.
 * @param {KeyboardEvent} event
 */
function handleKeyUp(event) {
    setKey(event.code, false);
}


/**
 * Sets the matching keyboard flag, if the key is used in the game.
 * @param {string} code - KeyboardEvent.code, e.g. 'ArrowLeft'.
 * @param {boolean} isPressed - True on keydown, false on keyup.
 */
function setKey(code, isPressed) {
    const key = keyMap[code];
    if (key) {
        keyboard[key] = isPressed;
    }
}


/**
 * Releases all keys, so Pepe doesn't keep walking in the next game.
 */
function resetKeyboard() {
    for (const key in keyboard) {
        keyboard[key] = false;
    }
}


/* ---------- Info dialog ---------- */

/**
 * Opens the dialog with the story and the controls and pauses the game meanwhile.
 * @param {MouseEvent} event
 */
function openInfoDialog(event) {
    // Remove focus, otherwise pressing Space (jump) would open the dialog again
    event.currentTarget.blur();
    pauseGame();
    document.getElementById('infoDialog').showModal();
}


/**
 * Freezes all intervals and sounds. Pressed keys are released,
 * otherwise Pepe would keep walking after the pause.
 */
function pauseGame() {
    isGamePaused = true;
    pauseAllSounds();
    resetKeyboard();
}


/**
 * Continues the game after the dialog was closed (X, Escape or click next to it).
 * The idle timer starts again, otherwise a long pause would send Pepe to sleep right away.
 */
function resumeGame() {
    isGamePaused = false;
    if (world) {
        resumeLoopSounds();
        world.character.lastActionTime = new Date().getTime();
    }
}


/**
 * Closes the info dialog.
 */
function closeInfoDialog() {
    document.getElementById('infoDialog').close();
}


/**
 * Closes the dialog when the dark area around it is clicked.
 * The content sits in an inner div, so only a click next to it has the dialog itself as target.
 * @param {MouseEvent} event
 */
function handleDialogClick(event) {
    if (event.target === event.currentTarget) {
        closeInfoDialog();
    }
}


/**
 * @returns {boolean} True if the info dialog is open.
 */
function isInfoDialogOpen() {
    return document.getElementById('infoDialog').open;
}


/* ---------- Touch controls ---------- */

/**
 * Connects the touch buttons with the keyboard flags.
 * Pointer events work for finger, mouse and pen alike.
 */
function initTouchControls() {
    const touchButtons = document.querySelectorAll('.touch-btn');
    for (const button of touchButtons) {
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


/**
 * Resets the keyboard flag stored in data-key.
 * @param {PointerEvent} event
 */
function handleTouchEnd(event) {
    keyboard[event.currentTarget.dataset.key] = false;
}


/**
 * Prevents the browser's default action, e.g. the long-press menu.
 * @param {Event} event
 */
function preventDefaultAction(event) {
    event.preventDefault();
}


/* ---------- Intervals ---------- */

/**
 * Starts an interval and remembers its id, so it can be stopped on restart.
 * The function only runs while the game is not paused.
 * @param {Function} fn - Function that is called repeatedly.
 * @param {number} time - Time between two calls in ms.
 */
function setStoppableInterval(fn, time) {
    const id = setInterval(runUnlessPaused, time, fn);
    intervalIds.push(id);
}


/**
 * Calls the interval function, unless the game is paused.
 * @param {Function} fn - The function of the interval.
 */
function runUnlessPaused(fn) {
    if (!isGamePaused) {
        fn();
    }
}


/**
 * Stops all intervals started with setStoppableInterval().
 */
function stopAllIntervals() {
    intervalIds.forEach(clearInterval);
    intervalIds = [];
}


/* ---------- Fullscreen ---------- */

/**
 * Switches between fullscreen and normal mode.
 * @param {MouseEvent} event
 */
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


/**
 * Shows the game in fullscreen, with a fallback for older Safari versions.
 */
function openFullscreen() {
    const element = document.getElementById('fullscreen');
    if (element.requestFullscreen) {
        element.requestFullscreen();
    } else if (element.webkitRequestFullscreen) {
        element.webkitRequestFullscreen();
    }
}


/**
 * Leaves fullscreen, with a fallback for older Safari versions.
 */
function closeFullscreen() {
    if (document.exitFullscreen) {
        document.exitFullscreen();
    } else if (document.webkitExitFullscreen) {
        document.webkitExitFullscreen();
    }
}
