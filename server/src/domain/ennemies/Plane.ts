import Enemy from "../Enemy.ts";
import {Coordinates2D} from "../../../../common/types.ts";
import {canvasDimensions, ENEMY_SPAWN_X, floorHeight} from "../../../../common/constant.ts";

export class Plane extends Enemy {

    static DIMENSIONS = {width: 90, height: 45};
    static HP = 5;
    static DAMAGE = 3;
    static TEXTURE = "plane";
    static SPAWN_HEIGHT = [50, canvasDimensions.height - floorHeight - 100];

    constructor() {
        super(
            Plane.DIMENSIONS,
            new Coordinates2D(ENEMY_SPAWN_X, Enemy.getASpawnHeight(Plane.SPAWN_HEIGHT)),
            Plane.HP,
            Plane.DAMAGE,
            Plane.TEXTURE
        );
    }
}