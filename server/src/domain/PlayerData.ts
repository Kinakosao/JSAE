import {Coordinates2D, Look, Vector} from "../../../common/types.ts";
import Entity from "./Entity.ts";

export default class PlayerData extends Entity {

    health: number;
    look: Look;

    constructor() {
        super({width: 45, height: 90}, new Coordinates2D(10, 360));
        this.health = 100;
        this.look = new Look();
    }

    override applyVector(vector: Vector): void {
        super.applyVector();
        this.look.applyVector(vector);
    }
}