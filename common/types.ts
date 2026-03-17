import {canvasDimensions, floorHeight} from "./constant.ts";

export interface Coordinates {
    x: number;
    y: number;
}

export class Coordinates2D implements Coordinates {
    x: number;
    y: number;

    constructor(x: number, y: number) {
        this.x = x;
        this.y = y;
    }

    static fromCoordinates(coordinates: Coordinates): Coordinates2D {
        return new Coordinates2D(coordinates.x, coordinates.y);
    }

    toString(): string {
        return `(${this.x}, ${this.y})`;
    }

    applyVector(vector: Vector, imageSize: Dimensions): void {
        this.applyVectorHorizontally(vector, imageSize);
        this.applyVectorVertically(vector, imageSize);
    }

    applyVectorHorizontally(vector: Vector, imageSize: Dimensions): void {
        // right
        if (vector.x > 0 && this.x < canvasDimensions.width - imageSize.width)
            this.x += vector.x;
        // left
        else if (vector.x < 0 && this.x > 0)
            this.x += vector.x;
    }

    applyVectorVertically(vector: Vector, imageSize: Dimensions): void {
        // down
        if (vector.y > 0 && this.y < canvasDimensions.height - imageSize.height - floorHeight)
            this.y += vector.y;
        // up
        else if (vector.y < 0 && this.y > 0)
            this.y += vector.y;
    }

    getDistanceFrom(other: Coordinates2D): number {
        return Math.sqrt(Math.pow(this.x - other.x, 2) + Math.pow(this.y - other.y, 2));
    }
}

export class Vector implements Coordinates {
    x: number;
    y: number;

    constructor(x: number, y: number) {
        this.x = x;
        this.y = y;
    }

    toString(): string {
        return `[${this.x}, ${this.y}]`;
    }

    add(vector: Vector): Vector {
        this.x += vector.x;
        this.y += vector.y;
        return this;
    }

    normalize(): Vector {
        const norm = Math.sqrt(this.x * this.x + this.y * this.y);
        this.x /= norm;
        this.y /= norm;
        return this;
    }

    multiply(scalar: number): Vector {
        this.x *= scalar;
        this.y *= scalar;
        return this;
    }

    getNorm (): number {
        return Math.sqrt(this.x * this.x + this.y * this.y);
    }

    remove(vector: Vector): Vector {
        this.x -= vector.x;
        this.y -= vector.y;
        return this;
    }
}

export type Dimensions = {
    height: number;
    width: number;
};

export type LookDirection =
    "right"
    | "left"
    | "up"
    | "down"
    | "top-left"
    | "top-right"
    | "bottom-left"
    | "bottom-right";

export class Look {
    direction: LookDirection;

    constructor() {
        this.direction = "right";
    }

    applyVector(vector: Vector): void {
        // right - up / down
        if (vector.x > 0) {
            if (vector.y > 0) {
                this.direction = "top-right";
            } else if (vector.y < 0) {
                this.direction = "bottom-right";
            } else
                this.direction = "right";
            // left - up / down
        } else if (vector.x < 0) {
            if (vector.y > 0) {
                this.direction = "top-left";
            } else if (vector.y < 0) {
                this.direction = "bottom-left";
            } else
                this.direction = "left";
            // up / down
        } else {
            if (vector.y > 0) {
                this.direction = "up";
            } else if (vector.y < 0) {
                this.direction = "down";
            }
        }
    }
}
