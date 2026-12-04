/**
 * Shows the character's energy.
 */
class StatusBarHealth extends StatusBar {
    IMAGES = [
        'assets/img/7_statusbars/1_statusbar/2_statusbar_health/orange/0.png',
        'assets/img/7_statusbars/1_statusbar/2_statusbar_health/orange/20.png',
        'assets/img/7_statusbars/1_statusbar/2_statusbar_health/orange/40.png',
        'assets/img/7_statusbars/1_statusbar/2_statusbar_health/orange/60.png',
        'assets/img/7_statusbars/1_statusbar/2_statusbar_health/orange/80.png',
        'assets/img/7_statusbars/1_statusbar/2_statusbar_health/orange/100.png'
    ];


    /**
     * IMAGES is set only after super(), so the images are loaded here.
     */
    constructor() {
        super();
        this.x = 40;
        this.y = 10;
        this.loadImages(this.IMAGES);
        this.setPercentage(100);
    }
}
