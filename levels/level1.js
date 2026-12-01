let level1;
function initLevel() {
level1 = new Level([
        new Chicken(),
        new Chicken(),
        new Chicken(),
        new LittleChicken(),
        new LittleChicken(),
        new LittleChicken(),
        new Endboss()
    ],
    [
        new Cloud()
    ],
    [
        new BackgroundObject('assets/img/5_background/layers/air.png', -720, 79),
        new BackgroundObject('assets/img/5_background/layers/3_third_layer/2.png', -720, 79),
        new BackgroundObject('assets/img/5_background/layers/2_second_layer/2.png', -720, 79),
        new BackgroundObject('assets/img/5_background/layers/1_first_layer/2.png', -720, 79),

        new BackgroundObject('assets/img/5_background/layers/air.png', 0, 79),
        new BackgroundObject('assets/img/5_background/layers/3_third_layer/1.png', 0, 79),
        new BackgroundObject('assets/img/5_background/layers/2_second_layer/1.png', 0, 79),
        new BackgroundObject('assets/img/5_background/layers/1_first_layer/1.png', 0, 79),
        new BackgroundObject('assets/img/5_background/layers/air.png', 720, 79),
        new BackgroundObject('assets/img/5_background/layers/3_third_layer/2.png', 720, 79),
        new BackgroundObject('assets/img/5_background/layers/2_second_layer/2.png', 720, 79),
        new BackgroundObject('assets/img/5_background/layers/1_first_layer/2.png', 720, 79),

        new BackgroundObject('assets/img/5_background/layers/air.png', 720*2, 79),
        new BackgroundObject('assets/img/5_background/layers/3_third_layer/1.png', 720*2, 79),
        new BackgroundObject('assets/img/5_background/layers/2_second_layer/1.png', 720*2, 79),
        new BackgroundObject('assets/img/5_background/layers/1_first_layer/1.png', 720*2, 79),
        new BackgroundObject('assets/img/5_background/layers/air.png', 720*3, 79),
        new BackgroundObject('assets/img/5_background/layers/3_third_layer/2.png', 720*3, 79),
        new BackgroundObject('assets/img/5_background/layers/2_second_layer/2.png', 720*3, 79),
        new BackgroundObject('assets/img/5_background/layers/1_first_layer/2.png', 720*3, 79)
    ]
);
};
