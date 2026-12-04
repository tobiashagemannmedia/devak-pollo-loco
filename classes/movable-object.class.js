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
    /** Sideways speed after a hit in px per frame, slows down until it is 0. */
    knockBackSpeed = 0;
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
     * Starts a knockback: the object flies away from the other object in a small arc.
     * It flies to the side where its center is. At the level edge it flies the other way,
     * so it never gets stuck between the edge and the other object.
     * @param {MovableObject} other - The object to get away from, e.g. the boss.
     * @param {number} maxX - The highest allowed x position (end of the level).
     */
    pushAwayFrom(other, maxX) {
        let direction = this.getCenterX() < other.getCenterX() ? -1 : 1;
        if (this.isAtLevelEdge(direction, maxX)) {
            direction = -direction;
        }
        this.knockBackSpeed = direction * 16;
        this.speedY = 18;
    }


    /**
     * Moves the object by its knockback speed and slows it down by 10 % per frame.
     * From 16 px per frame this adds up to about 160 px, spread over half a second.
     * @param {number} maxX - The highest allowed x position (end of the level).
     */
    updateKnockBack(maxX) {
        if (this.knockBackSpeed == 0) {
            return;
        }
        this.x = Math.min(Math.max(this.x + this.knockBackSpeed, 0), maxX);
        this.knockBackSpeed *= 0.9;
        if (Math.abs(this.knockBackSpeed) < 0.5) {
            this.knockBackSpeed = 0;
        }
    }


    /**
     * @param {number} direction - -1 for left, 1 for right.
     * @param {number} maxX - The highest allowed x position (end of the level).
     * @returns {boolean} True if there is less than 100px of room in that direction.
     */
    isAtLevelEdge(direction, maxX) {
        if (direction < 0) {
            return this.x < 100;
        }
        return this.x > maxX - 100;
    }


    /**
     * @returns {number} Horizontal center of the object.
     */
    getCenterX() {
        return this.x + this.width / 2;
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
