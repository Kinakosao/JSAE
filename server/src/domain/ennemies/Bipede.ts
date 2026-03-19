import Enemy from "../Enemy.ts";
import {Coordinates2D} from "../../../../common/types.ts";
import {canvasDimensions, ENEMY_SPAWN_X, floorHeight} from "../../../../common/constant.ts";

export class Bipede extends Enemy {

    static DIMENSIONS = {width: 45, height: 90};
    static HP = 20;
    static DAMAGE = 1;
    static TEXTURE = "bipede";
    static SPAWN_HEIGHT = [canvasDimensions.height - floorHeight - 80, canvasDimensions.height - floorHeight - 100];

    constructor() {
        super(
            Bipede.DIMENSIONS,
            new Coordinates2D(ENEMY_SPAWN_X, Enemy.getASpawnHeight(Bipede.SPAWN_HEIGHT)),
            Bipede.HP,
            Bipede.DAMAGE,
            Bipede.TEXTURE
        );
    }
}