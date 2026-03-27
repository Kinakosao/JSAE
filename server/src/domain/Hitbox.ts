import {type Coordinates, Coordinates2D, type Dimensions} from "../../../common/types.ts";

interface HitboxInterface {
    position: Coordinates;
    dimensions: Dimensions;
    offset?: Coordinates;
}

export default class Hitbox implements HitboxInterface{
    position: Coordinates2D;
    dimensions: Dimensions;
    offset?: Coordinates;

    constructor(origin: Coordinates2D, dimensions: Dimensions, offset?: Coordinates) {
        this.position = origin;
        this.dimensions = dimensions;
        this.offset = offset;
        this.applyOffset();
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
        return new Coordinates2D(this.position.x + this.dimensions.width / 2 + (this.offset?.x || 0), this.position.y + this.dimensions.height / 2 + (this.offset?.y || 0));
    }

    getTopLeft(): Coordinates2D {
        return this.position;
    }

    getTopRight(): Coordinates2D {
        return new Coordinates2D(this.position.x + this.dimensions.width, this.position.y);
    }

    getBottomLeft(): Coordinates2D {
        return new Coordinates2D(this.position.x, this.position.y + this.dimensions.height);
    }

    getBottomRight(): Coordinates2D {
        return new Coordinates2D(this.position.x + this.dimensions.width, this.position.y + this.dimensions.height);
    }

    relocate(newOrigin: Coordinates): void {
        this.position = Coordinates2D.fromCoordinates(newOrigin);
        this.applyOffset();
    }

    private applyOffset(): void {
        if (!this.offset) return;
        this.position.x = this.position.x + this.offset!.x;
        this.position.y = this.position.y + this.offset!.y;
    }
}