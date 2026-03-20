import Enemy from "../Enemy.ts";
import {Coordinates2D, RNG} from "../../../../common/types.ts";
import {canvasDimensions, ENEMY_SPAWN_X, floorHeight} from "../../../../common/constant.ts";
import Projectile from "../Projectile.ts";

export class Tank extends Enemy {

    static DIMENSIONS = {width: 90, height: 45};
    static HP = 10;
    static DAMAGE = 2;
    static TEXTURE = "tank";
    static SPAWN_HEIGHT = [canvasDimensions.height - floorHeight - 35, canvasDimensions.height - floorHeight - 55];
    static SHOOT_PROBABILITY = 0.02;

    constructor() {
        super(
            Tank.DIMENSIONS,
            new Coordinates2D(ENEMY_SPAWN_X, Enemy.getASpawnHeight(Tank.SPAWN_HEIGHT)),
            Tank.HP,
            Tank.DAMAGE,
            Tank.TEXTURE
        );
    }

    attemptShoot(): Projectile | null {
        if (RNG.randomProbability(Tank.SHOOT_PROBABILITY))
            return new Projectile(
                this.getHitboxCenter(),
                1,
                false
            );
        return null;
    }
}