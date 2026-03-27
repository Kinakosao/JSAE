import Enemy from "../Enemy.ts";
import {Coordinates2D} from "../../../../common/types.ts";
import {ENEMY_SPAWN_X, floorHeight, gameViewDimensions} from "../../../../common/constant.ts";
import {DefaultBehavior} from "../ai/DefaultBehavior.ts";

export class Heli extends Enemy {

    static INFO = {dimensions: {width: 160, height: 60}, offset: {x: 20, y: 15}};
    static HP = 10;
    static DAMAGE = 1;
    static ASSET = "heli";
    static DEFAULT_TEXTURE = "idle";
    static SPAWN_HEIGHT = [50, gameViewDimensions.height - floorHeight - 100];
    static SHOOT_PROBABILITY = 0.03;

    constructor(hpMultiplicator:number) {
        super(
            Heli.INFO,
            new Coordinates2D(ENEMY_SPAWN_X, Enemy.getASpawnHeight(Heli.SPAWN_HEIGHT)),
            Math.floor(Heli.HP*hpMultiplicator),
            Heli.DAMAGE,
            Heli.ASSET,
            Heli.DEFAULT_TEXTURE,
            [new DefaultBehavior()]
        );
    }

    toString(): string {
        return "Helico";
    }
}