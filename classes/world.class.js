/**
 * The running game: holds the level, the character and the status bars,
 * checks collisions, decides when the game is over and draws everything on the canvas.
 */
class World {
    level = level1;
    character = new Character();
    endboss;
    canvas;
    ctx;
    keyboard;
    cameraX = 0;
    animationFrameId = 0;
    statusBarHealth = new StatusBarHealth();
    statusBarBottles = new StatusBarBottles();
    statusBarCoins = new StatusBarCoins();
    statusBarEndboss = new StatusBarEndboss();
    throwableObjects = [];
    maxBottles = this.level.bottles.length;
    maxCoins = this.level.coins.length;
    lastThrow = 0;
    throwCooldown = 500;
    /** Time when the end screen is shown, 0 while the game is still running. */
    gameEndTime = 0;
    /** Delay before the end screen, so the dead animation can be seen. */
    endScreenDelay = 1500;
    hasWon = false;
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
        this.setWorld();
        this.draw();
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
                this.endboss = enemy;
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
     * Checks that may run every 100 ms.
     */
    runSlowChecks() {
        this.checkCollisions();
        this.checkCollectBottles();
        this.checkCollectCoins();
        this.removeFallenBottles();
        this.checkGameEnd();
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
     * Throws a bottle when D is pressed and throwing is allowed.
     */
    checkThrowObjects() {
        if (!this.keyboard.D || !this.canThrow()) {
            return;
        }
        this.throwableObjects.push(this.createThrownBottle());
        this.character.bottles--;
        this.lastThrow = new Date().getTime();
        this.updateBottleBar();
        playSound(this.throwSound);
    }


    /**
     * Creates a bottle in front of the character, in the direction he is looking.
     * @returns {ThrowableObject} The thrown bottle.
     */
    createThrownBottle() {
        const throwsLeft = this.character.otherDirection;
        const x = throwsLeft ? this.character.x : this.character.x + 100;
        return new ThrowableObject(x, this.character.y + 130, throwsLeft);
    }


    /**
     * A dead character can't throw. The cooldown keeps a held key
     * from throwing 60 bottles per second.
     * @returns {boolean} True if the character is alive, has ammo and the cooldown is over.
     */
    canThrow() {
        return !this.character.isDead() && this.character.bottles > 0 && !this.isThrowCoolingDown();
    }


    /**
     * @returns {boolean} True if the last throw was less than throwCooldown ms ago.
     */
    isThrowCoolingDown() {
        return new Date().getTime() - this.lastThrow < this.throwCooldown;
    }


    /**
     * Picks up the bottles on the ground the character touches.
     */
    checkCollectBottles() {
        const collected = this.collectTouchedItems('bottles');
        if (collected > 0) {
            this.character.bottles += collected;
            this.updateBottleBar();
        }
    }


    /**
     * Picks up the coins the character touches.
     */
    checkCollectCoins() {
        const collected = this.collectTouchedItems('coins');
        if (collected > 0) {
            this.character.coins += collected;
            this.statusBarCoins.setPercentage(this.character.coins / this.maxCoins * 100);
        }
    }


    /**
     * Removes all items of a level list that the character touches.
     * @param {string} listName - Name of the list in the level, e.g. 'coins'.
     * @returns {number} How many items were collected.
     */
    collectTouchedItems(listName) {
        const items = this.level[listName];
        const collected = items.filter(this.character.isColliding.bind(this.character));
        this.level[listName] = items.filter(this.isNotInList.bind(null, collected));
        return collected.length;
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
     * @returns {boolean} True if the character lands on a chicken from above.
     */
    isStomping(enemy) {
        return enemy instanceof Chicken && this.character.isFallingOn(enemy);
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
            this.statusBarEndboss.setPercentage(enemy.energy);
        } else {
            enemy.die();
        }
    }


    /**
     * Removes thrown bottles that missed and fell below the canvas.
     */
    removeFallenBottles() {
        this.throwableObjects = this.throwableObjects.filter(this.isBottleOnScreen);
    }


    /**
     * Filter helper for removeFallenBottles().
     * @param {ThrowableObject} bottle - The bottle that is checked.
     * @returns {boolean} True if the bottle is still visible.
     */
    isBottleOnScreen(bottle) {
        return bottle.isOnScreen();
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
     * Notices when the character or the boss dies and shows the end screen
     * after a short delay, so the dead animation can be seen.
     */
    checkGameEnd() {
        const now = new Date().getTime();
        if (this.gameEndTime == 0 && (this.character.isDead() || this.endboss.isDead())) {
            this.hasWon = !this.character.isDead();
            this.gameEndTime = now + this.endScreenDelay;
        }
        if (this.gameEndTime > 0 && now >= this.gameEndTime) {
            showEndScreen(this.hasWon);
        }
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
        this.animationFrameId = requestAnimationFrame(this.draw.bind(this));
    }


    /**
     * Stops the draw loop. Without this, the old world would keep drawing after a restart.
     */
    stopDrawing() {
        cancelAnimationFrame(this.animationFrameId);
    }


    /**
     * Draws everything that moves with the camera.
     */
    drawMovingObjects() {
        this.addObjectsToMap(this.level.backgroundObjects);
        this.addObjectsToMap(this.level.clouds);
        this.addObjectsToMap(this.level.bottles);
        this.addObjectsToMap(this.level.coins);
        this.addObjectsToMap(this.level.enemies);
        this.addObjectsToMap(this.throwableObjects);
        this.addToMap(this.character);
    }


    /**
     * Draws everything that stays at the same place on the screen.
     * The boss bar only appears once the boss has noticed the character.
     */
    drawFixedObjects() {
        this.addToMap(this.statusBarHealth);
        this.addToMap(this.statusBarBottles);
        this.addToMap(this.statusBarCoins);
        if (this.endboss.isActive) {
            this.addToMap(this.statusBarEndboss);
        }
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
     * Draws one object. Mirroring is done by the object itself, see DrawableObject.drawOn().
     * @param {DrawableObject} object - The object to draw.
     */
    addToMap(object) {
        object.drawOn(this.ctx);
    }
}
