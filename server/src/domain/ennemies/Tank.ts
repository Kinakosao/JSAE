import Enemy from "../Enemy.ts";
import {Coordinates2D} from "../../../../common/types.ts";
import {ENEMY_SPAWN_X, floorHeight, gameViewDimensions} from "../../../../common/constant.ts";
import {DefaultBehavior} from "../ai/DefaultBehavior.ts";

export class Tank extends Enemy {

    static INFO = {dimensions: {width: 150, height: 70}, offset: {x: 20, y: 20}};
    static HP = 10;
    static DAMAGE = 1;
    static ASSET = "tank";
    static DEFAULT_TEXTURE = "idle";
    static SPAWN_HEIGHT = [
        gameViewDimensions.height - floorHeight - Tank.INFO.dimensions.height - Tank.INFO.offset.y * 2,
        gameViewDimensions.height - floorHeight - Tank.INFO.dimensions.height - Tank.INFO.offset.y * 1.5
    ];
    static SHOOT_PROBABILITY = 0.02;

    constructor(hpMultiplicator:number) {
        super(
            Tank.INFO,
            new Coordinates2D(ENEMY_SPAWN_X, Enemy.getASpawnHeight(Tank.SPAWN_HEIGHT)),
            Math.floor(Tank.HP*hpMultiplicator),
            Tank.DAMAGE,
            Tank.ASSET,
            Tank.DEFAULT_TEXTURE,
            [new DefaultBehavior()]
        );
    }

    toString(): string {
        return "Tank";
    }
}