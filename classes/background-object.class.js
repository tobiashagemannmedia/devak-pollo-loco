/**
 * One layer of the background, as wide and high as the canvas.
 */
class BackgroundObject extends MovableObject {
    width = 720;
    height = 480;


    /**
     * @param {string} imagePath - Path to the layer image.
     * @param {number} x - Horizontal position in the level.
     */
    constructor(imagePath, x) {
        super().loadImage(imagePath);
        this.x = x;
        this.y = 480 - this.height;
    }
}
