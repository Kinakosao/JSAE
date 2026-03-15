import {canvasDimensions} from "./constant.ts";

interface CoordinatesInterface {
    x: number;
    y: number;
    toString: () => string;
    applyVector: (vector: Vector, imageSize: Dimensions) => void;
}

export class Coordinates implements CoordinatesInterface {
    x: number;
    y: number;

    constructor(x: number, y: number) {
        this.x = x;
        this.y = y;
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
        if (vector.y > 0 && this.y < canvasDimensions.height - imageSize.height)
            this.y += vector.y;
        // up
        else if (vector.y < 0 && this.y > 0)
            this.y += vector.y;
    }

    get getX() {
        return this.x;
    }

    get getY() {
        return this.y;
    }
}


interface VectorInterface {
    x: number;
    y: number;
    toString: () => string;
    reduce: () => void;
}

export class Vector implements VectorInterface {
    x: number;
    y: number;

    constructor(x: number, y: number) {
        this.x = x;
        this.y = y;
    }

    toString(): string {
        return `[${this.x}, ${this.y}]`;
    }

    reduce() {
        if (this.x > 0.2)
            this.x = this.x - 0.5;
        else if (this.x < -0.2)
            this.x = this.x + 0.5;
        else
            this.x = 0;

        if (this.y > 0.2)
            this.y = this.y - 0.2;
        else if (this.y < -0.2)
            this.y = this.y + 0.2;
        else
            this.y = 0;
    }
}

export type Dimensions = {
    width: number;
    height: number;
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
