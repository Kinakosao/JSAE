import Enemy from "../Enemy.ts";
import {Coordinates2D, RNG} from "../../../../common/types.ts";
import {canvasDimensions, ENEMY_SPAWN_X, floorHeight} from "../../../../common/constant.ts";
import Projectile from "../Projectile.ts";

export class Tank extends Enemy {

    static DIMENSIONS = {width: 170, height: 90};
    static HP = 10;
    static DAMAGE = 2;
    static TEXTURE = "tank";
    static SPAWN_HEIGHT = [canvasDimensions.height - floorHeight - Tank.DIMENSIONS.height+10, canvasDimensions.height - floorHeight - Tank.DIMENSIONS.height-10];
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