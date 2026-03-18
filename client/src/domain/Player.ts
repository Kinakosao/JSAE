import {type Coordinates, Vector} from "../../../common/types.ts";

interface PlayerInterface {
    name: string;
    direction: Vector;
    position: Coordinates;
    shoots: boolean;
}

export default class Player implements PlayerInterface {

    name: string;
    direction: Vector;
    position: Coordinates;
    shoots: boolean;

    constructor(name: string) {
        this.name = name
        this.direction = new Vector(0, 0);
        this.shoots = false;
        this.position = {x: 0, y: 0};
    }

    getCenter = (): Coordinates => {
        return {x: this.position.x + 22.5, y: this.position.y + 45};
    }
}