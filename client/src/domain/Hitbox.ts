import {Coordinates} from "../../../common/types.ts";

interface HitboxInterface {
    origin: Coordinates;
    height: number;
    width: number;
    isColliding: (other: Hitbox) => boolean;
    isInside: (point: Coordinates) => boolean;
}

export default class Hitbox implements HitboxInterface{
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
        collision = this.isInside(new Coordinates (other.origin.getX + other.width, other.origin.getY)) ||
            other.isInside(new Coordinates (this.origin.getX + this.width, this.origin.getY ));
        // early return to preserve performance
        if (collision) { return true; }

        // bottom left corner
        collision = this.isInside(new Coordinates (other.origin.getX, other.origin.getY + other.height)) ||
            other.isInside( new Coordinates(this.origin.getX, this.origin.getY + this.height));
        // early return to preserve performance
        if (collision) { return true; }

        // bottom right corner
        collision = this.isInside(new Coordinates (other.origin.getX + other.width, other.origin.getY + other.height )) ||
            other.isInside(new Coordinates (this.origin.getX + this.width, this.origin.getY + this.height ));

        return collision;
    }

    isInside(point: Coordinates): boolean {
        const hitbox : Coordinates[] = [
            this.origin,
            new Coordinates(this.origin.getX + this.width, this.origin.getY + this.height)
        ]

        // Check if the point is inside the hitbox by comparing its coordinates with the hitbox's corners'
        return point.getX >= hitbox[0].getX && point.getX <= hitbox[1].getX && point.getY >= hitbox[0].getY && point.getY <= hitbox[1].getY;
    }
}