/**
 * Endboss: waits until the character comes close, then hops towards him.
 * Dies after 5 bottle hits.
 */
class Endboss extends MovableObject {
    height = 400;
    width = 250;
    /** The feet end at 96-98 % of the image height, so y = 40 puts them on the ground line at 430. */
    y = 40;
    groundY = 40;
    speed = 4;
    world;
    isActive = false;
    activationDistance = 500;
    deadFrame = 0;
    deadFallStarted = false;
    hitSound = createSound('assets/audio/chicken_hit.m4a');
    deadSound = createSound('assets/audio/chicken_dead.m4a');

    offset = {
        top: 80,
        left: 20,
        right: 20,
        bottom: 20
    };

    IMAGES_ALERT = [
        'assets/img/4_enemie_boss_chicken/2_alert/G5.png',
        'assets/img/4_enemie_boss_chicken/2_alert/G6.png',
        'assets/img/4_enemie_boss_chicken/2_alert/G7.png',
        'assets/img/4_enemie_boss_chicken/2_alert/G8.png',
        'assets/img/4_enemie_boss_chicken/2_alert/G9.png',
        'assets/img/4_enemie_boss_chicken/2_alert/G10.png',
        'assets/img/4_enemie_boss_chicken/2_alert/G11.png',
        'assets/img/4_enemie_boss_chicken/2_alert/G12.png'
    ];

    IMAGES_WALKING = [
        'assets/img/4_enemie_boss_chicken/1_walk/G1.png',
        'assets/img/4_enemie_boss_chicken/1_walk/G2.png',
        'assets/img/4_enemie_boss_chicken/1_walk/G3.png',
        'assets/img/4_enemie_boss_chicken/1_walk/G4.png'
    ];

    IMAGES_HURT = [
        'assets/img/4_enemie_boss_chicken/4_hurt/G21.png',
        'assets/img/4_enemie_boss_chicken/4_hurt/G22.png',
        'assets/img/4_enemie_boss_chicken/4_hurt/G23.png'
    ];

    IMAGES_DEAD = [
        'assets/img/4_enemie_boss_chicken/5_dead/G24.png',
        'assets/img/4_enemie_boss_chicken/5_dead/G25.png',
        'assets/img/4_enemie_boss_chicken/5_dead/G26.png'
    ];


    /**
     * Loads all images and starts gravity, movement and animation.
     */
    constructor() {
        super().loadImage(this.IMAGES_ALERT[0]);
        this.loadImages(this.IMAGES_ALERT);
        this.loadImages(this.IMAGES_WALKING);
        this.loadImages(this.IMAGES_HURT);
        this.loadImages(this.IMAGES_DEAD);
        this.x = 2500;
        this.applyGravity();
        this.animate();
    }


    /**
     * Starts the intervals for movement (60 fps) and animation.
     */
    animate() {
        setStoppableInterval(this.moveEndboss.bind(this), 1000 / 60);
        setStoppableInterval(this.playEndbossAnimation.bind(this), 150);
    }


    /**
     * Waits until the character comes close, then hops towards him.
     * Moves only while in the air, so it looks like hopping, not walking.
     * The world is set by World.setWorld(), right after the level is created.
     */
    moveEndboss() {
        if (this.isDead() || !this.world) {
            return;
        }
        this.checkActivation();
        if (!this.isActive) {
            return;
        }
        if (this.isAboveGround()) {
            this.moveTowardsCharacter();
        } else {
            this.hop();
        }
    }


    /**
     * Activates the boss once the character is closer than activationDistance.
     * Once active, it stays active.
     */
    checkActivation() {
        const distance = Math.abs(this.world.character.x - this.x);
        if (distance < this.activationDistance) {
            this.isActive = true;
        }
    }


    /**
     * Moves one step towards the character.
     * The images look to the left, so they are mirrored when moving right.
     */
    moveTowardsCharacter() {
        if (this.world.character.x < this.x) {
            this.moveLeft();
            this.otherDirection = false;
        } else {
            this.moveRight();
            this.otherDirection = true;
        }
    }


    /**
     * Starts a small jump.
     */
    hop() {
        this.speedY = 20;
    }


    /**
     * A bottle hit takes 20 energy, so the boss dies after 5 hits.
     * The boss clucks loudly when hit and screams when he dies.
     */
    hitByBottle() {
        this.hit(20);
        if (this.isDead()) {
            playSound(this.deadSound);
        } else {
            playSound(this.hitSound);
        }
    }


    /**
     * Chooses the animation that fits the current state.
     */
    playEndbossAnimation() {
        if (this.isDead()) {
            this.playDeadAnimation();
        } else if (this.isHurt()) {
            this.playAnimation(this.IMAGES_HURT);
        } else if (this.isActive) {
            this.playAnimation(this.IMAGES_WALKING);
        } else {
            this.playAnimation(this.IMAGES_ALERT);
        }
    }


    /**
     * Shows each dead image once (no loop), then lets the boss fall out of the screen.
     */
    playDeadAnimation() {
        if (this.deadFrame < this.IMAGES_DEAD.length) {
            const path = this.IMAGES_DEAD[this.deadFrame];
            this.img = this.imageCache[path];
            this.deadFrame++;
        } else {
            this.startDeadFall();
        }
    }


    /**
     * applyGravity() stops for dead objects, so a boss killed in the air would hang there.
     * The flag makes sure the fall interval is started only once.
     */
    startDeadFall() {
        if (this.deadFallStarted) {
            return;
        }
        this.deadFallStarted = true;
        this.speedY = 0;
        this.applyDeadGravity();
    }
}
