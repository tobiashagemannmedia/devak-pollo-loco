/**
 * Small chicken: inherits walking, dying and sounds from Chicken,
 * only size, position and images differ.
 */
class LittleChicken extends Chicken {
    height = 95;
    width = 70;
    y = 340;

    IMAGES_WALKING = [
        'assets/img/3_enemies_chicken/chicken_small/1_walk/1_w.png',
        'assets/img/3_enemies_chicken/chicken_small/1_walk/2_w.png',
        'assets/img/3_enemies_chicken/chicken_small/1_walk/3_w.png'
    ];
    IMAGE_DEAD = 'assets/img/3_enemies_chicken/chicken_small/2_dead/dead.png';

    constructor() {
        super();
        // Fields of a subclass are set only after super(), so the Chicken constructor
        // loaded the big chicken images. Load the small ones here.
        this.loadImage('assets/img/3_enemies_chicken/chicken_small/1_walk/1_w.png');
        this.loadImages(this.IMAGES_WALKING);
        this.x = 400 + Math.random() * 1000;
    };
}
