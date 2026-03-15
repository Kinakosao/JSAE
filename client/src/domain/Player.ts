import {Coordinates, Vector} from "../../../common/types.ts";

interface PlayerInterface {
    name: string;
    direction: Vector;
    position: Coordinates;
}

export default class Player implements PlayerInterface {

    name: string;
    direction: Vector;
    position: Coordinates;

    constructor(name: string) {
        this.name = name
        this.direction = new Vector(0, 0);
        this.position = new Coordinates(0, 0);
    }

    setPosition(position: Coordinates) {
        this.position = position;
    }
}