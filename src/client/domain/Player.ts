import {Vector} from "../../common/types.ts";

export default class Player {

    name: string;
    direction: Vector;

    constructor(name: string) {
        this.name = name
        this.direction = new Vector(0, 0);
    }
}