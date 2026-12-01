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
    statusBar = new StatusBar();
    throwableObjects = [];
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

    /**
     * Quiet chicken clucking in the background, looped while the game runs.
     */
    playAmbientSound() {
        this.ambient_sound.loop = true;
        this.ambient_sound.volume = 0.2;
        this.ambient_sound.play();
    }

    setWorld() {
        this.character.world = this;
    };

    run() {
        setStoppableInterval(() => {
            this.checkCollisions();
            this.checkThrowObjects();
            this.checkBottleHits();
        }, 100);
    }

    checkThrowObjects() {
        if (this.keyboard.D) {
            const bottle = new ThrowableObject(this.character.x + 100, this.character.y + 100);
            this.throwableObjects.push(bottle);
            playSound(this.throw_sound);
        }
    }

    checkCollisions() {
        for (const enemy of this.level.enemies) {
            // Dead chickens can't hurt the character anymore
            if (this.character.isColliding(enemy) && !enemy.isDead()) {
                this.character.hit();
                this.statusBar.setPercentage(this.character.energy);
                console.log('Collision with Character, energy', this.character.energy);
                if (enemy instanceof Chicken) {
                    // play() without restart, so the cluck doesn't stutter while colliding
                    enemy.hit_sound.play();
                }
            }
        }
    }

    /**
     * Kills every living chicken that is hit by a bottle and removes that bottle.
     */
    checkBottleHits() {
        const usedBottles = [];
        for (const bottle of this.throwableObjects) {
            for (const enemy of this.level.enemies) {
                if (enemy instanceof Chicken && !enemy.isDead() && bottle.isColliding(enemy)) {
                    enemy.die();
                    usedBottles.push(bottle);
                    break;
                }
            }
        }
        this.throwableObjects = this.throwableObjects.filter(this.isUnusedBottle.bind(null, usedBottles));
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
        this.addObjectsToMap(this.level.enemies);
        this.addObjectsToMap(this.throwableObjects);
        this.addToMap(this.character);

        this.ctx.translate(-this.camera_x, 0);
        // ------ Space for fixed Objects ------
        this.addToMap(this.statusBar);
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