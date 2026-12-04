let level1;


/**
 * Creates level 1 with all enemies, clouds, background layers and bottles.
 * Is called before every new game, so each game starts with fresh objects.
 */
function initLevel() {
    level1 = new Level(
        createEnemies(),
        [new Cloud()],
        createBackgroundObjects(),
        createBottles(10)
    );
}


/**
 * @returns {MovableObject[]} Three normal chickens, three small chickens and the endboss.
 */
function createEnemies() {
    return [
        new Chicken(),
        new Chicken(),
        new Chicken(),
        new LittleChicken(),
        new LittleChicken(),
        new LittleChicken(),
        new Endboss()
    ];
}


/**
 * Creates 5 background segments from x = -720 to x = 2160, each 720 px wide.
 * The two image versions alternate, so the segments fit together without gaps.
 * @returns {BackgroundObject[]} All background layers.
 */
function createBackgroundObjects() {
    const backgroundObjects = [];
    for (let segment = -1; segment <= 3; segment++) {
        const imageNumber = segment % 2 == 0 ? 1 : 2;
        backgroundObjects.push(...createBackgroundSegment(segment * 720, imageNumber));
    }
    return backgroundObjects;
}


/**
 * Creates the four layers of one background segment, from back to front.
 * @param {number} x - Left edge of the segment.
 * @param {number} imageNumber - 1 or 2, the version of the layer images.
 * @returns {BackgroundObject[]} The four layers.
 */
function createBackgroundSegment(x, imageNumber) {
    const path = 'assets/img/5_background/layers/';
    return [
        new BackgroundObject(path + 'air.png', x),
        new BackgroundObject(path + '3_third_layer/' + imageNumber + '.png', x),
        new BackgroundObject(path + '2_second_layer/' + imageNumber + '.png', x),
        new BackgroundObject(path + '1_first_layer/' + imageNumber + '.png', x)
    ];
}


/**
 * @param {number} amount - How many bottles are placed in the level.
 * @returns {Bottle[]} Bottles at random positions.
 */
function createBottles(amount) {
    const bottles = [];
    for (let i = 0; i < amount; i++) {
        bottles.push(new Bottle());
    }
    return bottles;
}
