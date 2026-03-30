import {type Coordinates, Coordinates2D, type Dimensions} from "../../../common/types.ts";

interface HitboxInterface {
    position: Coordinates;
    dimensions: Dimensions;
    offset?: Coordinates;
}

export interface RectInterface {
    x: number;
    y: number;
    w: number;
    h: number;
}

export default class Hitbox implements HitboxInterface {
    position: Coordinates2D;
    dimensions: Dimensions;
    offset?: Coordinates;

    constructor(origin: Coordinates2D, dimensions: Dimensions, offset?: Coordinates, applyOffset:boolean = true) {
        this.position = origin;
        this.dimensions = dimensions;
        this.offset = offset;
        if (applyOffset)
            this.applyOffset();
    }

    static fromObject(hitbox: HitboxInterface): Hitbox {
        return new Hitbox(Coordinates2D.fromCoordinates(hitbox.position), hitbox.dimensions, hitbox.offset, false);
    }

    isColliding(other: Hitbox): boolean {
        let collision;

        collision = this.isInside(other.getTopLeft()) || other.isInside(this.getTopLeft());
        // early return to preserve performance
        if (collision) {
            return true;
        }

        collision = this.isInside(other.getTopRight()) || other.isInside(this.getTopRight());
        // early return to preserve performance
        if (collision) {
            return true;
        }

        collision = this.isInside(other.getBottomLeft()) || other.isInside(this.getBottomLeft());
        // early return to preserve performance
        if (collision) {
            return true;
        }

        collision = this.isInside(other.getBottomRight()) || other.isInside(this.getBottomRight());

        return collision;
    }

    isInside(point: Coordinates): boolean {
        const topLeft = this.getTopLeft();
        const bottomRight = this.getBottomRight();

        return point.x >= topLeft.x && point.x <= bottomRight.x && point.y >= topLeft.y && point.y <= bottomRight.y;
    }

    getCenter(): Coordinates2D {
        return new Coordinates2D(
            this.position.x + this.dimensions.width / 2,
            this.position.y + this.dimensions.height / 2
        );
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

    toRect(): RectInterface {
        return {x: this.position.x, y: this.position.y, w: this.dimensions.width, h: this.dimensions.height}
    }

    private applyOffset(): void {
        if (!this.offset) return;
        this.position.x = this.position.x + this.offset!.x;
        this.position.y = this.position.y + this.offset!.y;
    }

    getSpritePositionFromHitbox(): Coordinates2D {
        const x = this.position.x - (this.offset?.x || 0);
        const y = this.position.y - (this.offset?.y || 0);
        return new Coordinates2D(x, y);
    }
}