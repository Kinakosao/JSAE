import Enemy from "../Enemy.ts";
import {Coordinates2D, RNG} from "../../../../common/types.ts";
import {canvasDimensions, ENEMY_SPAWN_X, floorHeight} from "../../../../common/constant.ts";
import Projectile from "../Projectile.ts";

export class Plane extends Enemy {

    static DIMENSIONS = {width: 130, height: 67};
    static HP = 5;
    static DAMAGE = 3;
    static TEXTURE = "plane";
    static SPAWN_HEIGHT = [50, canvasDimensions.height - floorHeight - 100];
    static SHOOT_PROBABILITY = 0.04;

    constructor() {
        super(
            Plane.DIMENSIONS,
            new Coordinates2D(ENEMY_SPAWN_X, Enemy.getASpawnHeight(Plane.SPAWN_HEIGHT)),
            Plane.HP,
            Plane.DAMAGE,
            Plane.TEXTURE
        );
    }

    attemptShoot(): Projectile | null {
        if (RNG.randomProbability(Plane.SHOOT_PROBABILITY))
            return new Projectile(
                this.getHitboxCenter(),
                1,
                false
            );
        return null;
    }
}