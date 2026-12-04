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
     * Same height as the character's health bar, mirrored to the right edge (720 - 40 - 200).
     */
    constructor() {
        super();
        this.x = 480;
        this.y = 10;
        this.loadImages(this.IMAGES);
        this.setPercentage(100);
    }
}
