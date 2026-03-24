import Enemy from "../Enemy.ts";
import {Coordinates2D} from "../../../../common/types.ts";
import {canvasDimensions, ENEMY_SPAWN_X, floorHeight} from "../../../../common/constant.ts";
import {DefaultBehavior} from "../ai/DefaultBehavior.ts";

export class Helico extends Enemy {

    static INFO = {dimensions: {width: 160, height: 60}, offset: {x: 20, y: 15}};
    static HP = 10;
    static DAMAGE = 2;
    static TEXTURE = "heli";
    static SPAWN_HEIGHT = [50, canvasDimensions.height - floorHeight - 100];
    static SHOOT_PROBABILITY = 0.03;

    constructor(hpMultiplicator:number) {
        super(
            Helico.INFO,
            new Coordinates2D(ENEMY_SPAWN_X, Enemy.getASpawnHeight(Helico.SPAWN_HEIGHT)),
            Math.floor(Helico.HP*hpMultiplicator),
            Helico.DAMAGE,
            Helico.TEXTURE,
            [new DefaultBehavior()]
        );
    }

    toString(): string {
        return "Helico";
    }
}