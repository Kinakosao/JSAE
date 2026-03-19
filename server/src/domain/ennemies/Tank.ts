import Enemy from "../Enemy.ts";
import {Coordinates2D} from "../../../../common/types.ts";
import {canvasDimensions, ENEMY_SPAWN_X, floorHeight} from "../../../../common/constant.ts";

export class Tank extends Enemy {

    static DIMENSIONS = {width: 90, height: 45};
    static HP = 10;
    static DAMAGE = 2;
    static TEXTURE = "tank";
    static SPAWN_HEIGHT = [canvasDimensions.height - floorHeight - 35, canvasDimensions.height - floorHeight - 55];

    constructor() {
        super(
            Tank.DIMENSIONS,
            new Coordinates2D(ENEMY_SPAWN_X, Enemy.getASpawnHeight(Tank.SPAWN_HEIGHT)),
            Tank.HP,
            Tank.DAMAGE,
            Tank.TEXTURE
        );
    }
}