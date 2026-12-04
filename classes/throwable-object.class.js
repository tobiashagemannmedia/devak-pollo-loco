/**
 * Bottle thrown by the character. Flies in a flat arc and rotates.
 */
class ThrowableObject extends MovableObject {
    IMAGES_ROTATION = [
        'assets/img/6_salsa_bottle/bottle_rotation/1_bottle_rotation.png',
        'assets/img/6_salsa_bottle/bottle_rotation/2_bottle_rotation.png',
        'assets/img/6_salsa_bottle/bottle_rotation/3_bottle_rotation.png',
        'assets/img/6_salsa_bottle/bottle_rotation/4_bottle_rotation.png'
    ];


    /**
     * @param {number} x - Start position, horizontal.
     * @param {number} y - Start position, vertical.
     * @param {boolean} throwsLeft - True if the character looks to the left.
     */
    constructor(x, y, throwsLeft) {
        super().loadImage('assets/img/6_salsa_bottle/salsa_bottle.png');
        this.loadImages(this.IMAGES_ROTATION);
        this.x = x;
        this.y = y;
        this.otherDirection = throwsLeft;
        this.height = 70;
        this.width = 60;
        this.throw();
    }


    /**
     * Starts the flight: gravity, forward movement and rotation.
     * The flat arc keeps the bottle at chicken height, so close chickens can be hit too.
     */
    throw() {
        this.speedY = 12;
        this.applyGravity();
        setStoppableInterval(this.moveForward.bind(this), 25);
        setStoppableInterval(this.rotate.bind(this), 80);
    }


    /**
     * Moves the bottle in the throw direction. Faster movement makes the throw longer,
     * the arc height stays the same.
     */
    moveForward() {
        if (this.otherDirection) {
            this.x -= 20;
        } else {
            this.x += 20;
        }
    }


    /**
     * @returns {boolean} True while the bottle has not fallen below the canvas.
     */
    isOnScreen() {
        return this.y < 480;
    }


    /**
     * Shows the next rotation image.
     */
    rotate() {
        this.playAnimation(this.IMAGES_ROTATION);
    }
}
