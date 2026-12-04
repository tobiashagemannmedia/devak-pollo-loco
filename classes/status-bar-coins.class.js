/**
 * Shows how many coins the character has collected.
 */
class StatusBarCoins extends StatusBar {
    IMAGES = [
        'assets/img/7_statusbars/1_statusbar/1_statusbar_coin/blue/0.png',
        'assets/img/7_statusbars/1_statusbar/1_statusbar_coin/blue/20.png',
        'assets/img/7_statusbars/1_statusbar/1_statusbar_coin/blue/40.png',
        'assets/img/7_statusbars/1_statusbar/1_statusbar_coin/blue/60.png',
        'assets/img/7_statusbars/1_statusbar/1_statusbar_coin/blue/80.png',
        'assets/img/7_statusbars/1_statusbar/1_statusbar_coin/blue/100.png'
    ];


    /**
     * IMAGES is set only after super(), so the images are loaded here.
     */
    constructor() {
        super();
        this.x = 40;
        this.y = 70;
        this.loadImages(this.IMAGES);
        this.setPercentage(0);
    }
}
