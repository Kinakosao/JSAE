import {Coordinates2D, type Coordinates, type Dimensions} from "../../../common/types.ts";

interface HitboxInterface {
    origin: Coordinates;
    dimensions: Dimensions;
}

export default class Hitbox implements HitboxInterface{
    origin: Coordinates2D;
    dimensions: Dimensions;

    constructor(origin: Coordinates2D, dimensions: Dimensions) {
        this.origin = origin;
        this.dimensions = dimensions;
    }

    isColliding(other: Hitbox): boolean {
        let collision;

        collision = this.isInside(other.getTopLeft()) || other.isInside(this.getTopLeft());
        // early return to preserve performance
        if (collision) { return true; }

        collision = this.isInside(other.getTopRight()) || other.isInside(this.getTopRight());
        // early return to preserve performance
        if (collision) { return true; }

        collision = this.isInside(other.getBottomLeft()) || other.isInside(this.getBottomLeft());
        // early return to preserve performance
        if (collision) { return true; }

        collision = this.isInside(other.getBottomRight()) || other.isInside(this.getBottomRight());

        return collision;
    }

    isInside(point: Coordinates): boolean {
        const topLeft = this.getTopLeft();
        const bottomRight = this.getBottomRight();

        return point.x >= topLeft.x && point.x <= bottomRight.x && point.y >= topLeft.y && point.y <= bottomRight.y;
    }

    getCenter(): Coordinates2D {
        return new Coordinates2D(this.origin.x + this.dimensions.width / 2, this.origin.y + this.dimensions.height / 2);
    }

    getTopLeft(): Coordinates2D {
        return this.origin;
    }

    getTopRight(): Coordinates2D {
        return new Coordinates2D(this.origin.x + this.dimensions.width, this.origin.y);
    }

    getBottomLeft(): Coordinates2D {
        return new Coordinates2D(this.origin.x, this.origin.y + this.dimensions.height);
    }

    getBottomRight(): Coordinates2D {
        return new Coordinates2D(this.origin.x + this.dimensions.width, this.origin.y + this.dimensions.height);
    }
}