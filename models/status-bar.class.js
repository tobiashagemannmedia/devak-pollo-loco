class StatusBar extends DrawableObject {

    percentage = 100;

    constructor() {
        super();
        this.width = 200;
        this.height = 60;
    }

    // setPercentage(50)
    setPercentage(percentage) {
        this.percentage = percentage; // => 0 ... 5
        const path = this.IMAGES[this.resolveImageIndex()];
        this.img = this.imageCache[path];
    }

    resolveImageIndex() {
        if (this.percentage == 100) {
            return 5;
        } else if (this.percentage >= 80) {
            return 4;
        } else if (this.percentage >= 60) {
            return 3;
        } else if (this.percentage >= 40) {
            return 2;
        } else if (this.percentage >= 20) {
            return 1;
        } else {
            return 0;
        }
    }
};