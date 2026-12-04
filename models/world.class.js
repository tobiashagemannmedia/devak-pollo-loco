class World {
    level = level1;
    character = new Character();
    enemies = level1.enemies;
    clouds = level1.clouds;
    backgroundobjects = level1.backgroundObjects;
    canvas;
    ctx;
    keyboard;
    camera_x = 0;
    statusBarHealth = new StatusBarHealth();
    statusBarBottles = new StatusBarBottles();
    throwableObjects = [];
    maxBottles = this.level.bottles.length;
    lastThrow = 0;
    throwCooldown = 500;
    throw_sound = createSound('assets/audio/throw.m4a');
    ambient_sound = createSound('assets/audio/chicken_ambient.m4a');

    constructor(canvas, keyboard) {
        this.ctx = canvas.getContext('2d');
        this.canvas = canvas;
        this.keyboard = keyboard;
        this.draw();
        this.setWorld();
        this.run();
        this.playAmbientSound();
    };

    playAmbientSound() {
        this.ambient_sound.loop = true;
        this.ambient_sound.volume = 0.2;
        this.ambient_sound.play();
    }

    setWorld() {
        this.character.world = this;
        // The boss needs the world to know where the character is
        for (const enemy of this.level.enemies) {
            if (enemy instanceof Endboss) {
                enemy.world = this;
            }
        }
    };

    run() {
        setStoppableInterval(() => {
            this.checkCollisions();
            this.checkCollectBottles();
        }, 100);
        // Stomps and bottle hits need a faster check than gravity (40 ms), otherwise
        // the short window in which the objects overlap can be skipped
        setStoppableInterval(this.checkStomps.bind(this), 1000 / 60);
        setStoppableInterval(this.checkBottleHits.bind(this), 1000 / 60);
        // A short tap on D lasts less than 100 ms, so it needs the fast check too.
        // The throw cooldown keeps a held key from throwing 60 bottles per second.
        setStoppableInterval(this.checkThrowObjects.bind(this), 1000 / 60);
    }

    /**
     * Throws a bottle if D is pressed, the character has ammo and the cooldown is over.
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
        playSound(this.throw_sound);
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
        this.level.bottles = this.level.bottles.filter(this.isUnusedBottle.bind(null, collected));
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

    checkCollisions() {
        for (const enemy of this.level.enemies) {
            // Dead chickens can't hurt the character anymore
            if (!this.character.isColliding(enemy) || enemy.isDead()) {
                continue;
            }
            // Landing on a chicken is handled by checkStomps(), so no damage here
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
            enemy.hit_sound.play();
        }
    }

    /**
     * Kills every living chicken that is hit by a bottle and removes that bottle.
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
        this.throwableObjects = this.throwableObjects.filter(this.isUnusedBottle.bind(null, usedBottles));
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

    isUnusedBottle(usedBottles, bottle) {
        return !usedBottles.includes(bottle);
    }

    /**
     * @type {object} = Numerical offsets for this instance's coordinates and dimensions,
     * used for collision check.
     */
    offset = {
        top: 0,
        left: 0,
        right: 0,
        bottom: 0
    }

    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        this.ctx.translate(this.camera_x, 0);

        this.addObjectsToMap(this.level.backgroundObjects);
        this.addObjectsToMap(this.level.clouds);
        this.addObjectsToMap(this.level.bottles);
        this.addObjectsToMap(this.level.enemies);
        this.addObjectsToMap(this.throwableObjects);
        this.addToMap(this.character);

        this.ctx.translate(-this.camera_x, 0);
        // ------ Space for fixed Objects ------
        this.addToMap(this.statusBarHealth);
        this.addToMap(this.statusBarBottles);
        this.ctx.translate(this.camera_x, 0);

        this.ctx.translate(-this.camera_x, 0);

        requestAnimationFrame(() => {
            this.draw();
        });
    }

    addObjectsToMap(objects) {
        objects.forEach(o => {
            this.addToMap(o);
        });
    }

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

    flipImage(mo) {
        this.ctx.save();
        this.ctx.translate(mo.width, 0);
        this.ctx.scale(-1, 1);
        mo.x = mo.x * -1;
    }

    flipImageBack(mo) {
        mo.x = mo.x * -1;
        this.ctx.restore();
    }
}