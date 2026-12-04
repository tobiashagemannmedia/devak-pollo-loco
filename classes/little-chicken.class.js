/**
 * Small chicken: inherits walking, dying and sounds from Chicken.
 * It is smaller and faster, so it is harder to hit.
 */
class LittleChicken extends Chicken {
    height = 55;
    width = 60;
    /** The feet end at 89.7 % of the image height, so y = 377 puts them on the ground line at 426. */
    y = 377;

    offset = {
        top: 0,
        left: 4,
        right: 4,
        bottom: 2
    };

    IMAGES_WALKING = [
        'assets/img/3_enemies_chicken/chicken_small/1_walk/1_w.png',
        'assets/img/3_enemies_chicken/chicken_small/1_walk/2_w.png',
        'assets/img/3_enemies_chicken/chicken_small/1_walk/3_w.png'
    ];
    IMAGE_DEAD = 'assets/img/3_enemies_chicken/chicken_small/2_dead/dead.png';


    /**
     * Fields of a subclass are set only after super(), so the Chicken constructor
     * loaded the big chicken images. The small ones and the higher speed are set here.
     */
    constructor() {
        super();
        this.loadImage('assets/img/3_enemies_chicken/chicken_small/1_walk/1_w.png');
        this.loadImages(this.IMAGES_WALKING);
        this.speed = 0.4 + Math.random() * 0.4;
    }
}
