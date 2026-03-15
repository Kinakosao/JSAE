import {Coordinates, type Dimensions, Vector} from "../../common/types.ts";

export interface PlayerDataInterface {
    player: PlayerData;
    direction: Vector;
}

export default class PlayerData {

    position: Coordinates;
    dimensions: Dimensions;
    health: number;

    constructor() {
        this.position = new Coordinates(10, 360);
        this.health = 100;
        this.dimensions = {width: 45, height:90};
    }
}