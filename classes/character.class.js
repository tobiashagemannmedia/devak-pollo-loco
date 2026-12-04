/**
 * Pepe, the playable character. Is controlled by the keyboard or the touch buttons.
 */
class Character extends MovableObject {
    height = 230;
    y = 80;
    /** Pepe's feet are at the very bottom of his images, so y = 200 puts them on the ground line at 430. */
    groundY = 200;
    speed = 10;
    bottles = 0;
    coins = 0;
    world;
    deadFallStarted = false;
    /** Time of the last key press, used for the sleep animation. */
    lastActionTime = new Date().getTime();
    sleepDelay = 15000;
    /** Counts animation ticks, so idle and sleep can run at half speed. */
    idleTick = 0;
    /** Bottom edge of the hitbox before the last gravity step, used to detect a stomp from above. */
    previousBottom = 0;
    lastThrow = 0;
    throwCooldown = 500;
    walkingSound = createSound('assets/audio/walking.m4a');
    jumpSound = createSound('assets/audio/jump.m4a');
    throwSound = createSound('assets/audio/throw.m4a');
    snoringSound = createSound('assets/audio/snoring.m4a');
    hurtSound = createSound('assets/audio/character_hurt.m4a');
    deadSound = createSound('assets/audio/character_dead.m4a');

    offset = {
        top: 120,
        bottom: 30,
        left: 40,
        right: 30
    };

    IMAGES_IDLE = [
        'assets/img/2_character_pepe/1_idle/idle/I-1.png',
        'assets/img/2_character_pepe/1_idle/idle/I-2.png',
        'assets/img/2_character_pepe/1_idle/idle/I-3.png',
        'assets/img/2_character_pepe/1_idle/idle/I-4.png',
        'assets/img/2_character_pepe/1_idle/idle/I-5.png',
        'assets/img/2_character_pepe/1_idle/idle/I-6.png',
        'assets/img/2_character_pepe/1_idle/idle/I-7.png',
        'assets/img/2_character_pepe/1_idle/idle/I-8.png',
        'assets/img/2_character_pepe/1_idle/idle/I-9.png',
        'assets/img/2_character_pepe/1_idle/idle/I-10.png'
    ];

    IMAGES_SLEEPING = [
        'assets/img/2_character_pepe/1_idle/long_idle/I-11.png',
        'assets/img/2_character_pepe/1_idle/long_idle/I-12.png',
        'assets/img/2_character_pepe/1_idle/long_idle/I-13.png',
        'assets/img/2_character_pepe/1_idle/long_idle/I-14.png',
        'assets/img/2_character_pepe/1_idle/long_idle/I-15.png',
        'assets/img/2_character_pepe/1_idle/long_idle/I-16.png',
        'assets/img/2_character_pepe/1_idle/long_idle/I-17.png',
        'assets/img/2_character_pepe/1_idle/long_idle/I-18.png',
        'assets/img/2_character_pepe/1_idle/long_idle/I-19.png',
        'assets/img/2_character_pepe/1_idle/long_idle/I-20.png'
    ];

    IMAGES_WALKING = [
        'assets/img/2_character_pepe/2_walk/W-21.png',
        'assets/img/2_character_pepe/2_walk/W-22.png',
        'assets/img/2_character_pepe/2_walk/W-23.png',
        'assets/img/2_character_pepe/2_walk/W-24.png',
        'assets/img/2_character_pepe/2_walk/W-25.png',
        'assets/img/2_character_pepe/2_walk/W-26.png'
    ];

    IMAGES_JUMPING = [
        'assets/img/2_character_pepe/3_jump/J-31.png',
        'assets/img/2_character_pepe/3_jump/J-32.png',
        'assets/img/2_character_pepe/3_jump/J-33.png',
        'assets/img/2_character_pepe/3_jump/J-34.png',
        'assets/img/2_character_pepe/3_jump/J-35.png',
        'assets/img/2_character_pepe/3_jump/J-36.png',
        'assets/img/2_character_pepe/3_jump/J-37.png',
        'assets/img/2_character_pepe/3_jump/J-38.png',
        'assets/img/2_character_pepe/3_jump/J-39.png'
    ];

    IMAGES_DEAD = [
        'assets/img/2_character_pepe/5_dead/D-51.png',
        'assets/img/2_character_pepe/5_dead/D-52.png',
        'assets/img/2_character_pepe/5_dead/D-53.png',
        'assets/img/2_character_pepe/5_dead/D-54.png',
        'assets/img/2_character_pepe/5_dead/D-55.png',
        'assets/img/2_character_pepe/5_dead/D-56.png',
        'assets/img/2_character_pepe/5_dead/D-57.png'
    ];

    IMAGES_HURT = [
        'assets/img/2_character_pepe/4_hurt/H-41.png',
        'assets/img/2_character_pepe/4_hurt/H-42.png',
        'assets/img/2_character_pepe/4_hurt/H-43.png'
    ];


    /**
     * Loads all images and starts gravity, movement and animation.
     */
    constructor() {
        super().loadImage('assets/img/2_character_pepe/1_idle/idle/I-1.png');
        this.loadImages(this.IMAGES_IDLE);
        this.loadImages(this.IMAGES_SLEEPING);
        this.loadImages(this.IMAGES_WALKING);
        this.loadImages(this.IMAGES_JUMPING);
        this.loadImages(this.IMAGES_DEAD);
        this.loadImages(this.IMAGES_HURT);
        this.applyGravity();
        this.animate();
    }


    /**
     * Starts the intervals for movement (60 fps) and animation (10 fps).
     */
    animate() {
        setStoppableInterval(this.moveCharacter.bind(this), 1000 / 60);
        setStoppableInterval(this.playCharacterAnimation.bind(this), 100);
    }


    /**
     * Chooses the animation that fits the current state.
     */
    playCharacterAnimation() {
        if (this.isDead()) {
            this.playDeadAnimation();
        } else if (this.isHurt()) {
            this.playAnimation(this.IMAGES_HURT);
        } else if (this.isAboveGround()) {
            this.playAnimation(this.IMAGES_JUMPING);
        } else if (this.isWalking()) {
            this.playAnimation(this.IMAGES_WALKING);
        } else {
            this.playIdleAnimation();
        }
    }


    /**
     * Plays the dead animation and lets Pepe fall out of the screen.
     */
    playDeadAnimation() {
        this.playAnimation(this.IMAGES_DEAD);
        this.startDeadFall();
    }


    /**
     * Plays the idle animation, or the sleep animation after 15 seconds without input.
     * Runs at half speed, because breathing at 10 fps looks hectic.
     */
    playIdleAnimation() {
        this.idleTick++;
        if (this.idleTick % 2 != 0) {
            return;
        }
        if (this.isSleeping()) {
            this.playAnimation(this.IMAGES_SLEEPING);
            this.snore();
        } else {
            this.playAnimation(this.IMAGES_IDLE);
        }
    }


    /**
     * Snores once per sleep animation cycle (every 2 seconds), not on every frame.
     */
    snore() {
        if (this.idleTick % 20 == 0) {
            playSound(this.snoringSound);
        }
    }


    /**
     * @returns {boolean} True if no key was pressed for sleepDelay ms.
     */
    isSleeping() {
        return new Date().getTime() - this.lastActionTime > this.sleepDelay;
    }


    /**
     * @returns {boolean} True if any game key is pressed.
     */
    isAnyKeyPressed() {
        const keyboard = this.world.keyboard;
        return keyboard.LEFT || keyboard.RIGHT || keyboard.SPACE || keyboard.D;
    }


    /**
     * Takes damage, wakes Pepe up and lets him cry out.
     * @param {number} [damage=5] - Energy that is taken away.
     */
    hit(damage = 5) {
        super.hit(damage);
        this.lastActionTime = new Date().getTime();
        this.playHurtSound();
    }


    /**
     * Plays the hurt sound, but doesn't restart it while it is still running.
     * hit() is called every 100 ms during a collision, a restart would stutter.
     * When Pepe dies, the dead sound in startDeadFall() takes over.
     */
    playHurtSound() {
        if (!this.isDead() && this.hurtSound.paused) {
            startSound(this.hurtSound);
        }
    }


    /**
     * Remembers the hitbox bottom before each gravity step, then falls.
     */
    fall() {
        this.previousBottom = this.y + this.height - this.offset.bottom;
        super.fall();
    }


    /**
     * Small jump up with a scream, then Pepe falls through the ground.
     * The flag makes sure the fall and the scream are started only once.
     */
    startDeadFall() {
        if (this.deadFallStarted) {
            return;
        }
        this.deadFallStarted = true;
        playSound(this.deadSound);
        this.speedY = 20;
        this.applyDeadGravity();
    }


    /**
     * @returns {boolean} True if the left or right key is pressed.
     */
    isWalking() {
        return this.world.keyboard.RIGHT || this.world.keyboard.LEFT;
    }


    /**
     * Moves Pepe according to the pressed keys and lets the camera follow him.
     * A dead character can't walk or jump anymore.
     */
    moveCharacter() {
        if (this.isDead()) {
            this.walkingSound.pause();
            return;
        }
        if (this.isAnyKeyPressed()) {
            this.lastActionTime = new Date().getTime();
        }
        this.moveCharacterRight();
        this.moveCharacterLeft();
        this.moveCharacterJump();
        this.updateWalkingSound();
        this.world.cameraX = -this.x + 100;
    }


    /**
     * Plays the walking sound while Pepe walks on the ground and stops it otherwise.
     * The sound is only started when it is paused, so it isn't restarted 60 times per second.
     */
    updateWalkingSound() {
        const isWalkingOnGround = this.isWalking() && !this.isAboveGround();
        if (isWalkingOnGround && this.walkingSound.paused) {
            startSound(this.walkingSound);
        } else if (!isWalkingOnGround) {
            this.walkingSound.pause();
        }
    }


    /**
     * Walks right while the right key is pressed, until the end of the level.
     */
    moveCharacterRight() {
        if (this.world.keyboard.RIGHT && this.x < this.world.level.levelEndX) {
            this.moveRight();
            this.otherDirection = false;
        }
    }


    /**
     * Walks left while the left key is pressed, until the start of the level.
     */
    moveCharacterLeft() {
        if (this.world.keyboard.LEFT && this.x > 0) {
            this.moveLeft();
            this.otherDirection = true;
        }
    }


    /**
     * Jumps when space is pressed and Pepe stands on the ground.
     */
    moveCharacterJump() {
        if (this.world.keyboard.SPACE && !this.isAboveGround()) {
            this.jump();
            playSound(this.jumpSound);
        }
    }


    /**
     * A dead character can't throw. The cooldown keeps a held key
     * from throwing 60 bottles per second.
     * @returns {boolean} True if Pepe is alive, has ammo and the cooldown is over.
     */
    canThrow() {
        return !this.isDead() && this.bottles > 0 && !this.isThrowCoolingDown();
    }


    /**
     * @returns {boolean} True if the last throw was less than throwCooldown ms ago.
     */
    isThrowCoolingDown() {
        return new Date().getTime() - this.lastThrow < this.throwCooldown;
    }


    /**
     * Uses one bottle and throws it in the direction Pepe is looking.
     * @returns {ThrowableObject} The thrown bottle.
     */
    throwBottle() {
        const throwsLeft = this.otherDirection;
        const x = throwsLeft ? this.x : this.x + 100;
        this.bottles--;
        this.lastThrow = new Date().getTime();
        playSound(this.throwSound);
        return new ThrowableObject(x, this.y + 130, throwsLeft);
    }


    /**
     * Starts a jump. The animation starts at its first image,
     * otherwise it would continue where the last animation stopped.
     */
    jump() {
        super.jump();
        this.currentImage = 0;
    }


    /**
     * Checks if Pepe falls onto the enemy from above.
     * A negative speedY means falling, because fall() does y -= speedY.
     * Pepe's feet must have been above the enemy before the last gravity step,
     * so touching the enemy from the side while falling does not count.
     * A dead Pepe falls out of the screen and must not kill chickens on the way.
     * @param {MovableObject} enemy - The enemy Pepe is colliding with.
     * @returns {boolean} True if Pepe is alive and lands on the enemy.
     */
    isFallingOn(enemy) {
        const enemyTop = enemy.y + enemy.offset.top;
        return !this.isDead() && this.speedY < 0 && this.previousBottom <= enemyTop;
    }


    /**
     * Pushes Pepe away from the enemy with a small jump, e.g. after a hit by the boss.
     * Stays inside the level, a dead Pepe is not pushed anymore.
     * @param {MovableObject} enemy - The enemy that hit Pepe.
     */
    knockBack(enemy) {
        if (this.isDead()) {
            return;
        }
        const direction = this.x < enemy.x ? -1 : 1;
        this.x = Math.min(Math.max(this.x + direction * 150, 0), this.world.level.levelEndX);
        this.speedY = 15;
    }


    /**
     * Small bounce after landing on an enemy.
     */
    bounce() {
        this.speedY = 15;
        this.currentImage = 0;
    }
}
