/**
 * Cloud in the sky, drifts slowly to the left.
 */
class Cloud extends MovableObject {
    y = 20;
    height = 250;
    width = 500;


    /**
     * @param {number} x - Start position in the level.
     */
    constructor(x) {
        super().loadImage('assets/img/5_background/layers/4_clouds/1.png');
        this.x = x;
        this.animate();
    }


    /**
     * Moves the cloud to the left at 60 fps.
     */
    animate() {
        setStoppableInterval(this.moveLeft.bind(this), 1000 / 60);
    }
}
