import Enemy from "../Enemy.ts";
import {Coordinates2D} from "../../../../common/types.ts";
import {ENEMY_SPAWN_X, floorHeight, gameViewDimensions} from "../../../../common/constant.ts";
import {DefaultBehavior} from "../ai/DefaultBehavior.ts";
import { BipedeBehavior } from "../ai/BipedeBehavior.ts";

export class Bipede extends Enemy {

    static INFO = {dimensions: {width: 50, height: 150}, offset: {x: 20, y: 30}};
    static HP = 20;
    static DAMAGE = 1;
    static ASSET = "bipede";
    static DEFAULT_TEXTURE = "idle";
    static SPAWN_HEIGHT = [
        gameViewDimensions.height - floorHeight - Bipede.INFO.dimensions.height - Bipede.INFO.offset.y * 2,
        gameViewDimensions.height - floorHeight - Bipede.INFO.dimensions.height - Bipede.INFO.offset.y * 1.5
    ];
    static SHOOT_PROBABILITY = 0.05;

    constructor(hpMultiplicator:number) {
        super(
            Bipede.INFO,
            new Coordinates2D(ENEMY_SPAWN_X, Enemy.getASpawnHeight(Bipede.SPAWN_HEIGHT)),
            Math.floor(Bipede.HP*hpMultiplicator),
            Bipede.DAMAGE,
            Bipede.ASSET,
            Bipede.DEFAULT_TEXTURE,
            [new BipedeBehavior()]  
        );
    }

    toString(): string {
        return "Bipede";
    }
}