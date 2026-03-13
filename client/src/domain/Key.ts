export default class Key {
    up: boolean;
    down: boolean;
    left: boolean;
    right: boolean;

    constructor() {
        this.up = false;
        this.down = false;
        this.left = false;
        this.right = false;
    }

    toString(): string {
        return `up: ${this.up}, down: ${this.down}, left: ${this.left}, right: ${this.right}`;
    }
}