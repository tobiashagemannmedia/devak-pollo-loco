/**
 * Normal chicken: walks to the left, dies from a bottle or when Pepe lands on it.
 */
class Chicken extends MovableObject {
    height = 95;
    width = 70;
    y = 340;
    hitSound = createSound('assets/audio/chicken_hit.m4a');
    deadSound = createSound('assets/audio/chicken_dead.m4a');
    /** Energy the character loses per collision check (every 100 ms) while touching the chicken. */
    contactDamage = 5;

    offset = {
        top: 5,
        left: 5,
        right: 5,
        bottom: 5
    };

    IMAGES_WALKING = [
        'assets/img/3_enemies_chicken/chicken_normal/1_walk/1_w.png',
        'assets/img/3_enemies_chicken/chicken_normal/1_walk/2_w.png',
        'assets/img/3_enemies_chicken/chicken_normal/1_walk/3_w.png'
    ];
    IMAGE_DEAD = 'assets/img/3_enemies_chicken/chicken_normal/2_dead/dead.png';


    /**
     * Places the chicken at a random position and gives it a random speed.
     */
    constructor() {
        super().loadImage('assets/img/3_enemies_chicken/chicken_normal/1_walk/1_w.png');
        this.loadImages(this.IMAGES_WALKING);
        this.x = 720 + Math.random() * (2000 - 720);
        this.speed = 0.15 + Math.random() * 0.25;
        this.animate();
    }


    /**
     * Starts the intervals for walking (60 fps) and the walk animation (10 fps).
     */
    animate() {
        setStoppableInterval(this.walk.bind(this), 1000 / 60);
        setStoppableInterval(this.playWalkAnimation.bind(this), 100);
    }


    /**
     * Walks left as long as the chicken is alive.
     */
    walk() {
        if (!this.isDead()) {
            this.moveLeft();
        }
    }


    /**
     * Plays the walk animation as long as the chicken is alive.
     */
    playWalkAnimation() {
        if (!this.isDead()) {
            this.playAnimation(this.IMAGES_WALKING);
        }
    }


    /**
     * Kills the chicken: shows the dead image and plays the dead sound.
     */
    die() {
        this.energy = 0;
        this.loadImage(this.IMAGE_DEAD);
        playSound(this.deadSound);
    }
}
