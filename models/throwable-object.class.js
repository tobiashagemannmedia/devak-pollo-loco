class ThrowableObject extends MovableObject {

    IMAGES_ROTATION = [
        'assets/img/6_salsa_bottle/bottle_rotation/1_bottle_rotation.png',
        'assets/img/6_salsa_bottle/bottle_rotation/2_bottle_rotation.png',
        'assets/img/6_salsa_bottle/bottle_rotation/3_bottle_rotation.png',
        'assets/img/6_salsa_bottle/bottle_rotation/4_bottle_rotation.png'
    ];

    constructor(x, y) {
        super().loadImage('assets/img/6_salsa_bottle/salsa_bottle.png');
        this.loadImages(this.IMAGES_ROTATION);
        this.x = x;
        this.y = y;
        this.height = 70;
        this.width = 60;
        this.throw();
    }

    throw() {
        // Flat arc keeps the bottle at chicken height, so close chickens can be hit too
        this.speedY = 12;
        this.applyGravity();
        setStoppableInterval(this.moveForward.bind(this), 25);
        setStoppableInterval(this.rotate.bind(this), 80);
    }

    moveForward() {
        // Faster forward movement makes the throw longer, the arc height stays the same
        this.x += 20;
    }

    rotate() {
        this.playAnimation(this.IMAGES_ROTATION);
    }
}
