class Chicken extends MovableObject {

    height = 95;
    width = 70;
    y = 340;
    IMAGES_WALKING = [
        '../assets//img/3_enemies_chicken/chicken_normal/1_walk/1_w.png',
        '../assets//img/3_enemies_chicken/chicken_normal/1_walk/2_w.png',
        '../assets//img/3_enemies_chicken/chicken_normal/1_walk/3_w.png'
    ];

    constructor() {
        super().loadImage('../assets//img/3_enemies_chicken/chicken_normal/1_walk/1_w.png');
        this.loadImages(this.IMAGES_WALKING);
        this.x = 200 + Math.random() * 500;
        this.speed = 0.15 + Math.random() * 0.25;
        this.animate();
    };

    animate() {
        setStoppableInterval(() => {
            this.moveLeft();
        }, 1000 / 60);

        setStoppableInterval(() => {
            this.playAnimation(this.IMAGES_WALKING);
        }, 100);
    };

}