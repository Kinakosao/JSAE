import type {Coordinates} from "../../common/types.ts";

export default class Hitbox {
    origin: Coordinates;
    height: number;
    width: number;

    constructor(origin: Coordinates, height: number, width: number) {
        this.origin = origin;
        this.height = height;
        this.width = width;
    }

    isColliding(other: Hitbox): boolean {
        let collision;

        // top left corner
        collision = this.isInside(other.origin) || other.isInside(this.origin);
        // early return to preserve performance
        if (collision) { return true; }

        // top right corner
        collision = this.isInside({ x: other.origin.x + other.width, y: other.origin.y }) ||
            other.isInside({ x: this.origin.x + this.width, y: this.origin.y });
        // early return to preserve performance
        if (collision) { return true; }

        // bottom left corner
        collision = this.isInside({ x: other.origin.x, y: other.origin.y + other.height }) ||
            other.isInside({ x: this.origin.x, y: this.origin.y + this.height });
        // early return to preserve performance
        if (collision) { return true; }

        // bottom right corner
        collision = this.isInside({ x: other.origin.x + other.width, y: other.origin.y + other.height }) ||
            other.isInside({ x: this.origin.x + this.width, y: this.origin.y + this.height });

        return collision;
    }

    isInside(point: Coordinates): boolean {
        const hitbox : Coordinates[] = [
            this.origin,
            {x: this.origin.x + this.width, y: this.origin.y + this.height}
        ]

        // Check if the point is inside the hitbox by comparing its coordinates with the hitbox's corners'
        return point.x >= hitbox[0].x && point.x <= hitbox[1].x && point.y >= hitbox[0].y && point.y <= hitbox[1].y;
    }
}