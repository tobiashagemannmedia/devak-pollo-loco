class Character extends MovableObject {

    height = 230;
    y = 80;
    speed = 10;
    bottles = 0;
    walking_sound = createSound('assets/audio/walking.m4a');
    jump_sound = createSound('assets/audio/jump.m4a');

    offset = {
        top: 120,
        bottom: 30,
        left: 40,
        right: 30
    }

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
        'assets/img/2_character_pepe/5_dead/D-57.png',
    ];

    IMAGES_HURT = [
        'assets/img/2_character_pepe/4_hurt/H-41.png',
        'assets/img/2_character_pepe/4_hurt/H-42.png',
        'assets/img/2_character_pepe/4_hurt/H-43.png'
    ];

    world;
    currentImage = 0;
    deadFallStarted = false;

    constructor() {
        super().loadImage('assets/img/2_character_pepe/2_walk/W-21.png');
        this.loadImages(this.IMAGES_WALKING);
        this.loadImages(this.IMAGES_JUMPING);
        this.loadImages(this.IMAGES_DEAD);
        this.loadImages(this.IMAGES_HURT);
        this.applyGravity();
        this.animate();
    }

    animate() {
        setStoppableInterval(this.moveCharacter.bind(this), 1000 / 60);
        setStoppableInterval(this.playCharacterAnimation.bind(this), 100);
    }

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

    isWalking() {
        return this.world.keyboard.RIGHT || this.world.keyboard.LEFT;
    }

    moveCharacter() {
        this.walking_sound.pause();
        // A dead character can't walk or jump anymore
        if (this.isDead()) {
            return;
        }
        this.moveCharacterRight();
        this.moveCharacterLeft();
        this.moveCharacterJump();
        this.world.camera_x = -this.x + 100;
    }

    moveCharacterRight() {
        if (this.world.keyboard.RIGHT && this.x < this.world.level.level_end_x) {
            this.moveRight();
            this.otherDirection = false;
            this.walking_sound.play();
        }
    }

    moveCharacterLeft() {
        if (this.world.keyboard.LEFT && this.x > 0) {
            this.moveLeft();
            this.otherDirection = true;
            this.walking_sound.play();
        }
    }

    moveCharacterJump() {
        if (this.world.keyboard.SPACE && !this.isAboveGround()) {
            this.jump();
            playSound(this.jump_sound);
        }
    }

    /**
     * Checks if Pepe is in the air and moving down, e.g. landing on an enemy.
     * A negative speedY means falling, because applyGravity() does y -= speedY.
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