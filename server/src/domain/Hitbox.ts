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

        // top left corner
        collision = this.isInside(other.origin) || other.isInside(this.origin);
        // early return to preserve performance
        if (collision) { return true; }

        // top right corner
        collision = this.isInside(new Coordinates2D (other.origin.x + other.dimensions.width, other.origin.y)) ||
            other.isInside(new Coordinates2D (this.origin.x + this.dimensions.width, this.origin.y ));
        // early return to preserve performance
        if (collision) { return true; }

        // bottom left corner
        collision = this.isInside(new Coordinates2D (other.origin.x, other.origin.y + other.dimensions.height)) ||
            other.isInside( new Coordinates2D(this.origin.x, this.origin.y + this.dimensions.height));
        // early return to preserve performance
        if (collision) { return true; }

        // bottom right corner
        collision = this.isInside(new Coordinates2D (other.origin.x + other.dimensions.width, other.origin.y + other.dimensions.height )) ||
            other.isInside(new Coordinates2D (this.origin.x + this.dimensions.width, this.origin.y + this.dimensions.height ));

        return collision;
    }

    isInside(point: Coordinates): boolean {
        const hitbox : Coordinates[] = [
            this.origin,
            {x: this.origin.x + this.dimensions.width, y: this.origin.y + this.dimensions.height}
        ]

        // Check if the point is inside the hitbox by comparing its coordinates with the hitbox's corners'
        return point.x >= hitbox[0].x && point.x <= hitbox[1].y && point.y >= hitbox[0].x && point.y <= hitbox[1].y;
    }
}