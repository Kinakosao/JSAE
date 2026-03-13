import {Coordinates} from "../../common/types.ts";


export default class Player {

    position: Coordinates;
    health: number;
    height: number;
    width: number;

    constructor() {
        this.position = new Coordinates(10, 360);
        this.health = 100;
        this.height = 90;
        this.width = 45;
    }
}