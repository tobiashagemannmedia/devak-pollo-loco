/**
 * Endboss: waits until the character comes close, then hops towards him.
 * Attacks with a fast lunge when the character is near, gets faster with every hit
 * and dies after 5 bottle hits.
 */
class Endboss extends MovableObject {
    height = 400;
    width = 250;
    /**
     * The feet end at 93.6-96.6 % of the image height, depending on the animation.
     * y = 46 puts them on the ground line at 426 on average (at most 6px off).
     */
    y = 46;
    groundY = 46;
    speed = 4;
    /** Start speed of a hop, grows with every hit. */
    hopSpeed = 20;
    /** Energy the character loses when he touches the boss, 3 hits are deadly. */
    contactDamage = 35;
    attackDistance = 250;
    attackDuration = 800;
    attackCooldown = 2000;
    attackStartTime = 0;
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

    IMAGES_ATTACK = [
        'assets/img/4_enemie_boss_chicken/3_attack/G13.png',
        'assets/img/4_enemie_boss_chicken/3_attack/G14.png',
        'assets/img/4_enemie_boss_chicken/3_attack/G15.png',
        'assets/img/4_enemie_boss_chicken/3_attack/G16.png',
        'assets/img/4_enemie_boss_chicken/3_attack/G17.png',
        'assets/img/4_enemie_boss_chicken/3_attack/G18.png',
        'assets/img/4_enemie_boss_chicken/3_attack/G19.png',
        'assets/img/4_enemie_boss_chicken/3_attack/G20.png'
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
        this.loadImages(this.IMAGES_ATTACK);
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
     * On the ground it attacks with a lunge when the character is near enough.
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
        if (this.isAttacking()) {
            this.moveTowardsCharacter(this.speed * 2.5);
        } else if (this.isAboveGround()) {
            this.moveTowardsCharacter(this.speed);
        } else {
            this.hopOrAttack();
        }
    }


    /**
     * Starts an attack if the character is near and the cooldown is over, otherwise hops.
     */
    hopOrAttack() {
        if (this.canAttack()) {
            this.attackStartTime = new Date().getTime();
            this.currentImage = 0;
        } else {
            this.hop();
        }
    }


    /**
     * @returns {boolean} True while the lunge of the last attack is running.
     */
    isAttacking() {
        return new Date().getTime() - this.attackStartTime < this.attackDuration;
    }


    /**
     * @returns {boolean} True if the character is near and the last attack is long enough ago.
     */
    canAttack() {
        const distance = Math.abs(this.world.character.x - this.x);
        const isCooledDown = new Date().getTime() - this.attackStartTime > this.attackCooldown;
        return distance < this.attackDistance && isCooledDown;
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
     * @param {number} step - Pixels per frame, bigger during an attack.
     */
    moveTowardsCharacter(step) {
        if (this.world.character.x < this.x) {
            this.x -= step;
            this.otherDirection = false;
        } else {
            this.x += step;
            this.otherDirection = true;
        }
    }


    /**
     * Starts a jump. hopSpeed grows with every hit, so the jumps get higher and longer.
     */
    hop() {
        this.speedY = this.hopSpeed;
    }


    /**
     * A bottle hit takes 20 energy, so the boss dies after 5 hits.
     * The boss clucks loudly when hit, gets angrier and screams when he dies.
     */
    hitByBottle() {
        this.hit(20);
        if (this.isDead()) {
            playSound(this.deadSound);
        } else {
            playSound(this.hitSound);
            this.enrage();
        }
    }


    /**
     * Makes the boss faster and lets him jump higher, so the fight gets harder towards the end.
     * After 4 hits: speed 4 -> 7, hop speed 20 -> 26.
     */
    enrage() {
        this.speed += 0.75;
        this.hopSpeed += 1.5;
    }


    /**
     * Chooses the animation that fits the current state.
     */
    playEndbossAnimation() {
        if (this.isDead()) {
            this.playDeadAnimation();
        } else if (this.isHurt()) {
            this.playAnimation(this.IMAGES_HURT);
        } else if (this.isAttacking()) {
            this.playAnimation(this.IMAGES_ATTACK);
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
