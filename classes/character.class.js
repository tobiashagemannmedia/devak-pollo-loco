/**
 * Pepe, the playable character. Is controlled by the keyboard or the touch buttons.
 */
class Character extends MovableObject {
    height = 230;
    y = 80;
    speed = 10;
    bottles = 0;
    world;
    deadFallStarted = false;
    walkingSound = createSound('assets/audio/walking.m4a');
    jumpSound = createSound('assets/audio/jump.m4a');

    offset = {
        top: 120,
        bottom: 30,
        left: 40,
        right: 30
    };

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
        super().loadImage('assets/img/2_character_pepe/2_walk/W-21.png');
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
            this.playAnimation(this.IMAGES_DEAD);
            this.startDeadFall();
        } else if (this.isHurt()) {
            this.playAnimation(this.IMAGES_HURT);
        } else if (this.isAboveGround()) {
            this.playAnimation(this.IMAGES_JUMPING);
        } else if (this.isWalking()) {
            this.playAnimation(this.IMAGES_WALKING);
        }
    }


    /**
     * Small jump up, then Pepe falls through the ground.
     * The flag makes sure the fall interval is started only once.
     */
    startDeadFall() {
        if (this.deadFallStarted) {
            return;
        }
        this.deadFallStarted = true;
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
        this.walkingSound.pause();
        if (this.isDead()) {
            return;
        }
        this.moveCharacterRight();
        this.moveCharacterLeft();
        this.moveCharacterJump();
        this.world.cameraX = -this.x + 100;
    }


    /**
     * Walks right while the right key is pressed, until the end of the level.
     */
    moveCharacterRight() {
        if (this.world.keyboard.RIGHT && this.x < this.world.level.levelEndX) {
            this.moveRight();
            this.otherDirection = false;
            this.walkingSound.play();
        }
    }


    /**
     * Walks left while the left key is pressed, until the start of the level.
     */
    moveCharacterLeft() {
        if (this.world.keyboard.LEFT && this.x > 0) {
            this.moveLeft();
            this.otherDirection = true;
            this.walkingSound.play();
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
     * Checks if Pepe is in the air and moving down, e.g. landing on an enemy.
     * A negative speedY means falling, because fall() does y -= speedY.
     * @returns {boolean} True if Pepe is falling.
     */
    isFalling() {
        return this.isAboveGround() && this.speedY < 0;
    }


    /**
     * Small bounce after landing on an enemy.
     */
    bounce() {
        this.speedY = 15;
    }
}
