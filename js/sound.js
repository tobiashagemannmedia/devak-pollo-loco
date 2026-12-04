/**
 * Sound handling for the whole game: creating, playing and muting sounds.
 * The mute state is saved in localStorage, so it survives a page reload.
 */

let isMuted = loadMuteState();
const allSounds = [];


/**
 * @returns {boolean} The saved mute state, false if nothing is saved yet.
 */
function loadMuteState() {
    try {
        return JSON.parse(localStorage.getItem('isMuted') || 'false');
    } catch (error) {
        return false;
    }
}


/**
 * Creates an Audio object that respects the current mute state.
 * Use this for every sound in the game, e.g. createSound('assets/audio/jump.m4a')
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
    startSound(sound);
}


/**
 * Starts or continues a sound. play() returns a Promise that is rejected when the browser
 * blocks the sound (autoplay rule) or when pause() interrupts it. Without catch(),
 * every rejection would show up as "Uncaught (in promise)" in the console.
 * @param {HTMLAudioElement} sound
 */
function startSound(sound) {
    sound.play().catch(ignoreAudioError);
}


/**
 * A sound that can't play doesn't affect the game, so the error is ignored on purpose.
 */
function ignoreAudioError() {
    return;
}


/**
 * Applies the current mute state to a sound.
 * @param {HTMLAudioElement} sound
 */
function applyMuteState(sound) {
    sound.muted = isMuted;
}


/**
 * Switches all sounds on or off and saves the state in localStorage.
 * @param {MouseEvent} event
 */
function toggleSound(event) {
    // Remove focus, otherwise pressing Space (jump) would trigger the button again
    event.currentTarget.blur();
    isMuted = !isMuted;
    localStorage.setItem('isMuted', JSON.stringify(isMuted));
    allSounds.forEach(applyMuteState);
    updateSoundButton();
}


/**
 * Shows the speaker icon that fits the mute state.
 */
function updateSoundButton() {
    document.getElementById('soundBtn').classList.toggle('muted', isMuted);
}


/**
 * Pauses all sounds without rewinding them, e.g. while the game is paused.
 */
function pauseAllSounds() {
    allSounds.forEach(pauseSound);
}


/**
 * Pauses a single sound.
 * @param {HTMLAudioElement} sound
 */
function pauseSound(sound) {
    sound.pause();
}


/**
 * Continues the looping sounds (music and ambience) after a pause.
 * Short effects like jump or throw are not continued.
 */
function resumeLoopSounds() {
    allSounds.forEach(resumeIfLooping);
}


/**
 * Plays a sound again if it is a loop.
 * @param {HTMLAudioElement} sound
 */
function resumeIfLooping(sound) {
    if (sound.loop) {
        startSound(sound);
    }
}


/**
 * Stops all sounds and forgets them, so the new world starts with fresh sounds only.
 */
function stopAllSounds() {
    allSounds.forEach(stopSound);
    allSounds.length = 0;
}


/**
 * Stops a sound and rewinds it.
 * @param {HTMLAudioElement} sound
 */
function stopSound(sound) {
    sound.pause();
    sound.currentTime = 0;
}
