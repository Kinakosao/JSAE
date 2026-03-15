import {Coordinates2D, Vector} from "../../../common/types.ts";

interface PlayerInterface {
    name: string;
    direction: Vector;
    position: Coordinates2D;
}

export default class Player implements PlayerInterface {

    name: string;
    direction: Vector;
    position: Coordinates2D;

    constructor(name: string) {
        this.name = name
        this.direction = new Vector(0, 0);
        this.position = new Coordinates2D(0, 0);
    }

    setPosition(position: Coordinates2D) {
        this.position = position;
    }
}