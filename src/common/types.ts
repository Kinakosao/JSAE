interface CoordinatesInterface {
    x: number;
    y: number;
    toString: () => string;
}

export default class Coordinates implements CoordinatesInterface{
    x: number;
    y: number;

    constructor(x: number, y: number) {
        this.x = x;
        this.y = y;
    }

    toString(): string {
        return `(${this.x}, ${this.y})`;
    }
}