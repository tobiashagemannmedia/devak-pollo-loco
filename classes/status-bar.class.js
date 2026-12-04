/**
 * Base class for all status bars. Subclasses only define IMAGES and the position.
 * IMAGES must contain 6 images for 0, 20, 40, 60, 80 and 100 percent.
 */
class StatusBar extends DrawableObject {
    percentage = 100;


    /**
     * Sets the size that all status bars share.
     */
    constructor() {
        super();
        this.width = 200;
        this.height = 60;
    }


    /**
     * Shows the image that fits the given percentage.
     * @param {number} percentage - Value from 0 to 100.
     */
    setPercentage(percentage) {
        this.percentage = percentage;
        const path = this.IMAGES[this.resolveImageIndex()];
        this.img = this.imageCache[path];
    }


    /**
     * @returns {number} Index of the image in IMAGES (0 to 5) for the current percentage.
     */
    resolveImageIndex() {
        if (this.percentage == 100) {
            return 5;
        } else if (this.percentage >= 80) {
            return 4;
        } else if (this.percentage >= 60) {
            return 3;
        } else if (this.percentage >= 40) {
            return 2;
        } else if (this.percentage >= 20) {
            return 1;
        }
        return 0;
    }
}
