import {Vector} from "../../../common/types.ts";

interface PlayerInterface {
    name: string;
    direction: Vector;
    shoots: boolean;
}

export default class Player implements PlayerInterface {

    name: string;
    direction: Vector;
    shoots: boolean;

    constructor(name: string) {
        this.name = name
        this.direction = new Vector(0, 0);
        this.shoots = false;
    }
}