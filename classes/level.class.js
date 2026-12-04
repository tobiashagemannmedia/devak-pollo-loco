/**
 * Holds all objects of one level.
 */
class Level {
    enemies;
    clouds;
    backgroundObjects;
    bottles;
    coins;
    /** The character can't walk further right than this x position. */
    levelEndX = 720 * 3;


    /**
     * @param {MovableObject[]} enemies - Chickens and the endboss.
     * @param {Cloud[]} clouds - Clouds in the sky.
     * @param {BackgroundObject[]} backgroundObjects - Background layers.
     * @param {Bottle[]} bottles - Bottles lying on the ground.
     * @param {Coin[]} coins - Coins floating in the air.
     */
    constructor(enemies, clouds, backgroundObjects, bottles, coins) {
        this.enemies = enemies;
        this.clouds = clouds;
        this.backgroundObjects = backgroundObjects;
        this.bottles = bottles;
        this.coins = coins;
    }
}
