/**
 * Salsa bottle lying on the ground, can be collected by the character.
 */
class Bottle extends MovableObject {

    offset = {
        top: 10,
        left: 20,
        right: 15,
        bottom: 5
    };

    constructor() {
        super().loadImage('assets/img/6_salsa_bottle/1_salsa_bottle_on_ground.png');
        this.width = 70;
        this.height = 70;
        // Bottom edge at 435, same ground line as the chickens
        this.y = 365;
        this.x = 720 + Math.random() * (2000 - 720);
    }
}
