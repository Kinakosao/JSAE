import {type Coordinates, Coordinates2D, Look, Vector} from "../../../common/types.ts";
import Entity from "./Entity.ts";

export default class PlayerData extends Entity {
    id: number;
    health: number;
    look: Look;
    shoots: boolean;
    baseDamage: number;

    constructor(id: number) {
        super({width: 86, height:160 }, new Coordinates2D(10, 360));
        this.id = id;
        this.health = 100;
        this.look = new Look();
        this.shoots = false;
        this.baseDamage = 10;
    }

    override applyVector(vector: Vector): void {
        super.applyVector();
        this.look.applyVector(vector);
    }

    getGunPosition(): Coordinates {
        return {x: this.position.x + 90, y: this.position.y + 60};
    }
}