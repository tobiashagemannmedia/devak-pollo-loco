let level1;


/**
 * Creates level 1 with all enemies, clouds, background layers and bottles.
 * Is called before every new game, so each game starts with fresh objects.
 */
function initLevel() {
    level1 = new Level(
        createEnemies(),
        createClouds(5),
        createBackgroundObjects(),
        createObjects(Bottle, 10),
        createObjects(Coin, 10)
    );
}


/**
 * @returns {MovableObject[]} Four normal chickens, four small chickens and the endboss.
 */
function createEnemies() {
    const enemies = [
        ...createObjects(Chicken, 4),
        ...createObjects(LittleChicken, 4)
    ];
    enemies.push(new Endboss());
    return enemies;
}


/**
 * Creates several objects of the same class, e.g. createObjects(Bottle, 10).
 * @param {Function} ObjectClass - The class to create objects from.
 * @param {number} amount - How many objects are created.
 * @returns {Object[]} The new objects.
 */
function createObjects(ObjectClass, amount) {
    const objects = [];
    for (let i = 0; i < amount; i++) {
        objects.push(new ObjectClass());
    }
    return objects;
}


/**
 * Spreads the clouds over the level, one every 600 px.
 * @param {number} amount - How many clouds are created.
 * @returns {Cloud[]} The new clouds.
 */
function createClouds(amount) {
    const clouds = [];
    for (let i = 0; i < amount; i++) {
        clouds.push(new Cloud(i * 600));
    }
    return clouds;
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

