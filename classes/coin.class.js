/**
 * Coin floating in the air, can be collected by walking or jumping into it.
 */
class Coin extends MovableObject {
    width = 100;
    height = 100;

    offset = {
        top: 30,
        left: 30,
        right: 30,
        bottom: 30
    };

    IMAGES = [
        'assets/img/8_coin/coin_1.png',
        'assets/img/8_coin/coin_2.png'
    ];


    /**
     * Places the coin at a random position. Low coins can be collected by walking,
     * high ones only by jumping.
     */
    constructor() {
        super().loadImage(this.IMAGES[0]);
        this.loadImages(this.IMAGES);
        this.x = 500 + Math.random() * (2000 - 500);
        this.y = 100 + Math.random() * 180;
        this.animate();
    }


    /**
     * Lets the coin pulse by switching between its two images.
     */
    animate() {
        setStoppableInterval(this.playAnimation.bind(this, this.IMAGES), 300);
    }
}
