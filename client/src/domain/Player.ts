import {Vector} from "../../../common/types.ts";

interface PlayerInterface {
    name: string;
    direction: Vector;
}

export default class Player implements PlayerInterface{

    name: string;
    direction: Vector;

    constructor(name: string) {
        this.name = name
        this.direction = new Vector(0, 0);
    }
}