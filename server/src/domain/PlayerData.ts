import {Coordinates2D, type Dimensions, Look, Vector} from "../../../common/types.ts";

export interface PlayerDataInterface {
    player: PlayerData;
    direction: Vector;
}

export default class PlayerData {

    position: Coordinates2D;
    dimensions: Dimensions;
    health: number;
    look: Look;

    constructor() {
        this.position = new Coordinates2D(10, 360);
        this.health = 100;
        this.dimensions = {width: 45, height:90};
        this.look = new Look();
    }

    applyVector(vector: Vector, imageSize: Dimensions): void {
        this.position.applyVector(vector, imageSize);
        this.look.applyVector(vector);
    }
}