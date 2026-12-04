/**
 * Shows how many bottles the character has collected.
 */
class StatusBarBottles extends StatusBar {
    IMAGES = [
        'assets/img/7_statusbars/1_statusbar/3_statusbar_bottle/green/0.png',
        'assets/img/7_statusbars/1_statusbar/3_statusbar_bottle/green/20.png',
        'assets/img/7_statusbars/1_statusbar/3_statusbar_bottle/green/40.png',
        'assets/img/7_statusbars/1_statusbar/3_statusbar_bottle/green/60.png',
        'assets/img/7_statusbars/1_statusbar/3_statusbar_bottle/green/80.png',
        'assets/img/7_statusbars/1_statusbar/3_statusbar_bottle/green/100.png'
    ];


    /**
     * IMAGES is set only after super(), so the images are loaded here.
     */
    constructor() {
        super();
        this.x = 40;
        this.y = 40;
        this.loadImages(this.IMAGES);
        this.setPercentage(0);
    }
}
