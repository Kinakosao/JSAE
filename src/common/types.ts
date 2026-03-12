interface CoordinatesInterface {
    x: number;
    y: number;
    toString: () => string;
    applyVector: (vector: Vector) => void;
}

export class Coordinates implements CoordinatesInterface{
    x: number;
    y: number;

    constructor(x: number, y: number) {
        this.x = x;
        this.y = y;
    }

    toString(): string {
        return `(${this.x}, ${this.y})`;
    }

    applyVector (vector: Vector): void {
        this.x += vector.x;
        this.y += vector.y;
        return;
    }

    get getX() {
        return this.x;
    }

    get getY() {
        return this.y;
    }
}

interface VectorInterface {
    x : number;
    y : number;
    toString: () => string;
    reduce: () => void;
}

export class Vector implements VectorInterface{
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
            this.x = this.x - 0.2;
        else if (this.x < -0.2)
            this.x = this.x + 0.2;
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