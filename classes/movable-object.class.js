/**
 * Base class for everything that moves: character, enemies, clouds and bottles.
 * Provides gravity, collision check, energy and animation.
 */
class MovableObject extends DrawableObject {
    speed = 0.15;
    otherDirection = false;
    speedY = 0;
    acceleration = 2.5;
    energy = 100;
    lastHit = 0;
    /** y position where the object stands on the ground, subclasses can override it. */
    groundY = 185;

    /** Distances from the image edges to the hitbox, used for the collision check. */
    offset = {
        top: 0,
        left: 0,
        right: 0,
        bottom: 0
    };


    /**
     * Starts pulling the object down 25 times per second.
     */
    applyGravity() {
        setStoppableInterval(this.updateGravity.bind(this), 1000 / 25);
    }


    /**
     * One gravity step: moves the object by speedY and slows it down, or lets it land.
     * When dead, applyDeadGravity() takes over, otherwise both would pull at once.
     */
    updateGravity() {
        if (this.isDead()) {
            return;
        }
        if (this.isAboveGround() || this.speedY > 0) {
            this.fall();
        } else {
            this.land();
        }
    }


    /**
     * Puts the object exactly on the ground and stops the fall.
     * Without this, a fast fall would end a few pixels below the ground.
     */
    land() {
        this.y = this.groundY;
        this.speedY = 0;
    }


    /**
     * Lets a dead object fall without stopping at the ground.
     */
    applyDeadGravity() {
        setStoppableInterval(this.fall.bind(this), 1000 / 25);
    }


    /**
     * Moves the object by speedY. A positive speedY moves up, a negative one moves down.
     */
    fall() {
        this.y -= this.speedY;
        this.speedY -= this.acceleration;
    }


    /**
     * @returns {boolean} True if the object is above its ground. Thrown bottles are always in the air.
     */
    isAboveGround() {
        if (this instanceof ThrowableObject) {
            return true;
        }
        return this.y < this.groundY;
    }


    /**
     * Checks if the hitboxes of this object and another object overlap.
     * @param {MovableObject} mo - The other object, e.g. character.isColliding(chicken).
     * @returns {boolean} True if both hitboxes overlap.
     */
    isColliding(mo) {
        return this.x + this.width - this.offset.right > mo.x + mo.offset.left &&
            this.y + this.height - this.offset.bottom > mo.y + mo.offset.top &&
            this.x + this.offset.left < mo.x + mo.width - mo.offset.right &&
            this.y + this.offset.top < mo.y + mo.height - mo.offset.bottom;
    }


    /**
     * Pushes this object with a small jump out of the other object's hitbox,
     * to the side where its center is. If the level edge blocks that side,
     * it is pushed to the other side instead, so it never gets stuck inside.
     * @param {MovableObject} other - The object to get away from, e.g. the boss.
     * @param {number} maxX - The highest allowed x position (end of the level).
     */
    pushAwayFrom(other, maxX) {
        const pushLeft = this.getCenterX() < other.getCenterX();
        this.x = pushLeft ? this.getXLeftOf(other) : this.getXRightOf(other);
        if (this.x < 0 || this.x > maxX) {
            this.x = pushLeft ? this.getXRightOf(other) : this.getXLeftOf(other);
        }
        this.speedY = 15;
    }


    /**
     * @returns {number} Horizontal center of the object.
     */
    getCenterX() {
        return this.x + this.width / 2;
    }


    /**
     * @param {MovableObject} other - The object to stand next to.
     * @returns {number} x position where this hitbox ends 20px left of the other hitbox.
     */
    getXLeftOf(other) {
        return other.x + other.offset.left - this.width + this.offset.right - 20;
    }


    /**
     * @param {MovableObject} other - The object to stand next to.
     * @returns {number} x position where this hitbox starts 20px right of the other hitbox.
     */
    getXRightOf(other) {
        return other.x + other.width - other.offset.right - this.offset.left + 20;
    }


    /**
     * Takes damage and remembers the time for the hurt animation.
     * @param {number} [damage=5] - Energy that is taken away.
     */
    hit(damage = 5) {
        this.energy -= damage;
        if (this.energy < 0) {
            this.energy = 0;
        } else {
            this.lastHit = new Date().getTime();
        }
    }


    /**
     * @returns {boolean} True if the energy is used up.
     */
    isDead() {
        return this.energy == 0;
    }


    /**
     * @returns {boolean} True if the last hit was less than one second ago.
     */
    isHurt() {
        const secondsSinceHit = (new Date().getTime() - this.lastHit) / 1000;
        return secondsSinceHit < 1;
    }


    /**
     * Moves the object to the left by its speed.
     */
    moveLeft() {
        this.x -= this.speed;
    }


    /**
     * Moves the object to the right by its speed.
     */
    moveRight() {
        this.x += this.speed;
    }


    /**
     * Starts a jump, gravity pulls the object down again.
     */
    jump() {
        this.speedY = 30;
    }


    /**
     * Shows the next image of an animation, starts again after the last one.
     * @param {string[]} images - Paths of the animation images, they must be in the image cache.
     */
    playAnimation(images) {
        const index = this.currentImage % images.length;
        const path = images[index];
        this.img = this.imageCache[path];
        this.currentImage++;
    }
}
