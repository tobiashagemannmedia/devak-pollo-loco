class Chicken extends MovableObject {

    height = 95;
    width = 70;
    y = 340;
    hit_sound = createSound('assets/audio/chicken_hit.m4a');
    dead_sound = createSound('assets/audio/chicken_dead.m4a');
    IMAGES_WALKING = [
        '../assets//img/3_enemies_chicken/chicken_normal/1_walk/1_w.png',
        '../assets//img/3_enemies_chicken/chicken_normal/1_walk/2_w.png',
        '../assets//img/3_enemies_chicken/chicken_normal/1_walk/3_w.png'
    ];
    IMAGE_DEAD = '../assets/img/3_enemies_chicken/chicken_normal/2_dead/dead.png';

    constructor() {
        super().loadImage('../assets//img/3_enemies_chicken/chicken_normal/1_walk/1_w.png');
        this.loadImages(this.IMAGES_WALKING);
        this.x = 200 + Math.random() * 500;
        this.speed = 0.15 + Math.random() * 0.25;
        this.animate();
    };

    animate() {
        setStoppableInterval(() => {
            if (!this.isDead()) {
                this.moveLeft();
            }
        }, 1000 / 60);

        setStoppableInterval(() => {
            if (!this.isDead()) {
                this.playAnimation(this.IMAGES_WALKING);
            }
        }, 100);
    };

    /**
     * Kills the chicken: stops walking, shows the dead image and plays the squawk.
     */
    die() {
        this.energy = 0;
        this.loadImage(this.IMAGE_DEAD);
        playSound(this.dead_sound);
    }

}
