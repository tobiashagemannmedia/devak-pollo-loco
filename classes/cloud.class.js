/**
 * Cloud in the sky.
 */
class Cloud extends MovableObject {
    y = 20;
    height = 250;
    width = 500;


    /**
     * Places the cloud at a random position.
     */
    constructor() {
        super().loadImage('assets/img/5_background/layers/4_clouds/1.png');
        this.x = Math.random() * 500;
        this.animate();
    }


    /**
     * Moves the cloud to the left.
     */
    animate() {
        this.moveLeft();
    }
}
