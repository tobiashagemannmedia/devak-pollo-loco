/**
 * Base class for everything that is drawn on the canvas.
 */
class DrawableObject {
    /** Set to true to see the image frame (blue) and the hitbox (red) of characters and enemies. */
    static SHOW_FRAMES = false;

    x = 120;
    y = 250;
    height = 190;
    width = 100;
    img;
    imageCache = {};
    currentImage = 0;


    /**
     * Loads a single image and shows it right away.
     * @param {string} path - Path to the image file.
     */
    loadImage(path) {
        this.img = new Image();
        this.img.src = path;
    }


    /**
     * Loads several images into the image cache, e.g. for an animation.
     * @param {string[]} paths - Paths to the image files.
     */
    loadImages(paths) {
        for (const path of paths) {
            const img = new Image();
            img.src = path;
            this.imageCache[path] = img;
        }
    }


    /**
     * Draws the current image at the object's position.
     * The position is rounded to whole pixels: at positions like x = 1523.25 the canvas
     * smooths the image and mixes in pixels from outside its edges, which shows up
     * as thin flickering outlines (e.g. at the boss, whose speed has decimals after enrage()).
     * The game logic keeps the exact values, only the drawing is rounded.
     * @param {CanvasRenderingContext2D} ctx - The 2D context of the canvas.
     */
    draw(ctx) {
        ctx.drawImage(this.img, Math.round(this.x), Math.round(this.y), this.width, this.height);
    }


    /**
     * Draws the object with its debug frame, mirrored if it looks to the left.
     * @param {CanvasRenderingContext2D} ctx - The 2D context of the canvas.
     */
    drawOn(ctx) {
        if (this.otherDirection) {
            this.drawMirrored(ctx);
        } else {
            this.draw(ctx);
            this.drawFrame(ctx);
        }
    }


    /**
     * Mirrors the canvas horizontally, draws the object and undoes the mirroring.
     * In the mirrored canvas x runs to the left, so x is negated while drawing.
     * @param {CanvasRenderingContext2D} ctx - The 2D context of the canvas.
     */
    drawMirrored(ctx) {
        ctx.save();
        ctx.translate(this.width, 0);
        ctx.scale(-1, 1);
        this.x = this.x * -1;
        this.draw(ctx);
        this.drawFrame(ctx);
        this.x = this.x * -1;
        ctx.restore();
    }


    /**
     * Draws the image frame and the hitbox for debugging, only if SHOW_FRAMES is true.
     * @param {CanvasRenderingContext2D} ctx - The 2D context of the canvas.
     */
    drawFrame(ctx) {
        if (!DrawableObject.SHOW_FRAMES || !this.hasFrame()) {
            return;
        }
        this.strokeRect(ctx, 'blue', this.x, this.y, this.width, this.height);
        this.strokeRect(ctx, 'red',
            this.x + this.offset.left,
            this.y + this.offset.top,
            this.width - this.offset.left - this.offset.right,
            this.height - this.offset.top - this.offset.bottom
        );
    }


    /**
     * @returns {boolean} True for objects whose frame is useful for debugging.
     */
    hasFrame() {
        return this instanceof Character || this instanceof Chicken || this instanceof Endboss
            || this instanceof Coin || this instanceof Bottle;
    }


    /**
     * Draws the outline of a rectangle.
     * @param {CanvasRenderingContext2D} ctx - The 2D context of the canvas.
     * @param {string} color - Stroke color.
     * @param {number} x - Left edge.
     * @param {number} y - Top edge.
     * @param {number} width - Width of the rectangle.
     * @param {number} height - Height of the rectangle.
     */
    strokeRect(ctx, color, x, y, width, height) {
        ctx.beginPath();
        ctx.lineWidth = '3';
        ctx.strokeStyle = color;
        ctx.rect(x, y, width, height);
        ctx.stroke();
    }
}
