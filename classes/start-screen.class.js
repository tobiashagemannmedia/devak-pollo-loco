/**
 * Start image that fills the whole canvas before the game begins.
 */
class StartScreen extends DrawableObject {

    /**
     * Loads the start image and makes it as big as the canvas.
     */
    constructor() {
        super().loadImage('assets/img/9_intro_outro_screens/start/startscreen_1.png');
        this.x = 0;
        this.y = 0;
        this.width = 720;
        this.height = 480;
    }
}
