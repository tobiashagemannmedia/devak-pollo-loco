/**
 * Shows the endboss's energy in the top right corner.
 */
class StatusBarEndboss extends StatusBar {
    IMAGES = [
        'assets/img/7_statusbars/2_statusbar_endboss/orange/orange0.png',
        'assets/img/7_statusbars/2_statusbar_endboss/orange/orange20.png',
        'assets/img/7_statusbars/2_statusbar_endboss/orange/orange40.png',
        'assets/img/7_statusbars/2_statusbar_endboss/orange/orange60.png',
        'assets/img/7_statusbars/2_statusbar_endboss/orange/orange80.png',
        'assets/img/7_statusbars/2_statusbar_endboss/orange/orange100.png'
    ];


    /**
     * IMAGES is set only after super(), so the images are loaded here.
     * The images are flatter than the other bars, so the height is smaller.
     */
    constructor() {
        super();
        this.x = 480;
        this.y = 15;
        this.height = 53;
        this.loadImages(this.IMAGES);
        this.setPercentage(100);
    }
}
