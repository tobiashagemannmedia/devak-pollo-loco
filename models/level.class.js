class Level {
    enemies;
    clouds;
    backgroundObjects;
    bottles;
    level_end_x = 720*3;

    constructor(enemies, clouds, backgroundObjects, bottles){
        this.enemies = enemies;
        this.clouds = clouds;
        this.backgroundObjects = backgroundObjects;
        this.bottles = bottles;
    }
}
