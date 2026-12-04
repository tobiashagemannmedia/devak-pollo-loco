/**
 * The running game: holds the level, the character and the status bars,
 * checks collisions and draws everything on the canvas.
 */
class World {
    level = level1;
    character = new Character();
    canvas;
    ctx;
    keyboard;
    cameraX = 0;
    statusBarHealth = new StatusBarHealth();
    statusBarBottles = new StatusBarBottles();
    throwableObjects = [];
    maxBottles = this.level.bottles.length;
    lastThrow = 0;
    throwCooldown = 500;
    throwSound = createSound('assets/audio/throw.m4a');
    ambientSound = createSound('assets/audio/chicken_ambient.m4a');


    /**
     * @param {HTMLCanvasElement} canvas - The canvas the game is drawn on.
     * @param {Keyboard} keyboard - Holds the currently pressed keys.
     */
    constructor(canvas, keyboard) {
        this.ctx = canvas.getContext('2d');
        this.canvas = canvas;
        this.keyboard = keyboard;
        this.draw();
        this.setWorld();
        this.run();
        this.playAmbientSound();
    }


    /**
     * Plays the chicken background sound in a loop.
     */
    playAmbientSound() {
        this.ambientSound.loop = true;
        this.ambientSound.volume = 0.2;
        this.ambientSound.play();
    }


    /**
     * Gives the character and the boss a reference to this world,
     * so they can read the keyboard and the character's position.
     */
    setWorld() {
        this.character.world = this;
        for (const enemy of this.level.enemies) {
            if (enemy instanceof Endboss) {
                enemy.world = this;
            }
        }
    }


    /**
     * Starts the game loop: slow checks every 100 ms, fast checks at 60 fps.
     */
    run() {
        setStoppableInterval(this.runSlowChecks.bind(this), 100);
        setStoppableInterval(this.runFastChecks.bind(this), 1000 / 60);
    }


    /**
     * Checks that may run every 100 ms: damage and collecting bottles.
     */
    runSlowChecks() {
        this.checkCollisions();
        this.checkCollectBottles();
    }


    /**
     * Checks that need 60 fps. Stomps and bottle hits only overlap for a short time,
     * and a short tap on D lasts less than 100 ms.
     */
    runFastChecks() {
        this.checkStomps();
        this.checkBottleHits();
        this.checkThrowObjects();
    }


    /**
     * Throws a bottle if D is pressed, the character has ammo and the cooldown is over.
     * The cooldown keeps a held key from throwing 60 bottles per second.
     */
    checkThrowObjects() {
        if (!this.keyboard.D || this.character.bottles == 0 || this.isThrowCoolingDown()) {
            return;
        }
        const bottle = new ThrowableObject(this.character.x + 100, this.character.y + 130);
        this.throwableObjects.push(bottle);
        this.character.bottles--;
        this.lastThrow = new Date().getTime();
        this.updateBottleBar();
        playSound(this.throwSound);
    }


    /**
     * @returns {boolean} True if the last throw was less than throwCooldown ms ago.
     */
    isThrowCoolingDown() {
        return new Date().getTime() - this.lastThrow < this.throwCooldown;
    }


    /**
     * Picks up every bottle on the ground the character touches.
     */
    checkCollectBottles() {
        const collected = [];
        for (const bottle of this.level.bottles) {
            if (this.character.isColliding(bottle)) {
                collected.push(bottle);
            }
        }
        if (collected.length == 0) {
            return;
        }
        this.level.bottles = this.level.bottles.filter(this.isNotInList.bind(null, collected));
        this.character.bottles += collected.length;
        this.updateBottleBar();
    }


    /**
     * Converts the bottle count (0 ... maxBottles) into a percentage for the status bar.
     */
    updateBottleBar() {
        const percentage = this.character.bottles / this.maxBottles * 100;
        this.statusBarBottles.setPercentage(percentage);
    }


    /**
     * Damages the character for every living enemy he touches.
     * Landing on a chicken is handled by checkStomps(), so it causes no damage.
     */
    checkCollisions() {
        for (const enemy of this.level.enemies) {
            if (!this.character.isColliding(enemy) || enemy.isDead()) {
                continue;
            }
            if (this.isStomping(enemy)) {
                continue;
            }
            this.hitCharacter(enemy);
        }
    }


    /**
     * Kills every living chicken the character lands on and lets him bounce.
     */
    checkStomps() {
        for (const enemy of this.level.enemies) {
            if (!enemy.isDead() && this.character.isColliding(enemy) && this.isStomping(enemy)) {
                enemy.die();
                this.character.bounce();
            }
        }
    }


    /**
     * @param {MovableObject} enemy - The enemy the character is colliding with.
     * @returns {boolean} True if the character is falling onto a chicken.
     */
    isStomping(enemy) {
        return enemy instanceof Chicken && this.character.isFalling();
    }


    /**
     * Damages the character and updates the health bar.
     * @param {MovableObject} enemy - The enemy that touched the character.
     */
    hitCharacter(enemy) {
        this.character.hit();
        this.statusBarHealth.setPercentage(this.character.energy);
        if (enemy instanceof Chicken) {
            // play() without restart, so the cluck doesn't stutter while colliding
            enemy.hitSound.play();
        }
    }


    /**
     * Lets every thrown bottle hit the first living enemy it touches and removes that bottle.
     */
    checkBottleHits() {
        const usedBottles = [];
        for (const bottle of this.throwableObjects) {
            for (const enemy of this.level.enemies) {
                if (!enemy.isDead() && bottle.isColliding(enemy)) {
                    this.hitEnemyWithBottle(enemy);
                    usedBottles.push(bottle);
                    break;
                }
            }
        }
        this.throwableObjects = this.throwableObjects.filter(this.isNotInList.bind(null, usedBottles));
    }


    /**
     * Chickens die from one bottle, the boss only loses energy.
     * @param {MovableObject} enemy - The enemy that was hit.
     */
    hitEnemyWithBottle(enemy) {
        if (enemy instanceof Endboss) {
            enemy.hitByBottle();
        } else {
            enemy.die();
        }
    }


    /**
     * Filter helper: keeps only the items that are not in the given list.
     * @param {Object[]} list - Items that should be removed.
     * @param {Object} item - The item that is checked.
     * @returns {boolean} True if the item is not in the list.
     */
    isNotInList(list, item) {
        return !list.includes(item);
    }


    /**
     * Draws one frame and requests the next one.
     */
    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.ctx.translate(this.cameraX, 0);
        this.drawMovingObjects();
        this.ctx.translate(-this.cameraX, 0);
        this.drawFixedObjects();
        requestAnimationFrame(this.draw.bind(this));
    }


    /**
     * Draws everything that moves with the camera.
     */
    drawMovingObjects() {
        this.addObjectsToMap(this.level.backgroundObjects);
        this.addObjectsToMap(this.level.clouds);
        this.addObjectsToMap(this.level.bottles);
        this.addObjectsToMap(this.level.enemies);
        this.addObjectsToMap(this.throwableObjects);
        this.addToMap(this.character);
    }


    /**
     * Draws everything that stays at the same place on the screen.
     */
    drawFixedObjects() {
        this.addToMap(this.statusBarHealth);
        this.addToMap(this.statusBarBottles);
    }


    /**
     * Draws several objects.
     * @param {DrawableObject[]} objects - The objects to draw.
     */
    addObjectsToMap(objects) {
        for (const object of objects) {
            this.addToMap(object);
        }
    }


    /**
     * Draws one object, mirrored if it looks to the left.
     * @param {DrawableObject} mo - The object to draw.
     */
    addToMap(mo) {
        if (mo.otherDirection) {
            this.flipImage(mo);
        }
        mo.draw(this.ctx);
        mo.drawFrame(this.ctx);
        if (mo.otherDirection) {
            this.flipImageBack(mo);
        }
    }


    /**
     * Mirrors the canvas horizontally, so the object is drawn looking to the left.
     * @param {DrawableObject} mo - The object to mirror.
     */
    flipImage(mo) {
        this.ctx.save();
        this.ctx.translate(mo.width, 0);
        this.ctx.scale(-1, 1);
        mo.x = mo.x * -1;
    }


    /**
     * Undoes flipImage().
     * @param {DrawableObject} mo - The mirrored object.
     */
    flipImageBack(mo) {
        mo.x = mo.x * -1;
        this.ctx.restore();
    }
}
