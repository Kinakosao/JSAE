import Enemy from "../Enemy.ts";
import {Coordinates2D, RNG} from "../../../../common/types.ts";
import {canvasDimensions, ENEMY_SPAWN_X, floorHeight} from "../../../../common/constant.ts";
import Projectile from "../Projectile.ts";

export class Bipede extends Enemy {

    static DIMENSIONS = {width: 80, height: 170};
    static HP = 20;
    static DAMAGE = 1;
    static TEXTURE = "bipede";
    static SPAWN_HEIGHT = [canvasDimensions.height - floorHeight - Bipede.DIMENSIONS.height+10, canvasDimensions.height - floorHeight - Bipede.DIMENSIONS.height-10];
    static SHOOT_PROBABILITY = 0.05;

    constructor() {
        super(
            Bipede.DIMENSIONS,
            new Coordinates2D(ENEMY_SPAWN_X, Enemy.getASpawnHeight(Bipede.SPAWN_HEIGHT)),
            Bipede.HP,
            Bipede.DAMAGE,
            Bipede.TEXTURE
        );
    }

    attemptShoot(): Projectile | null {
        if (RNG.randomProbability(Bipede.SHOOT_PROBABILITY))
            return new Projectile(
                this.getHitboxCenter(),
                1,
                false
            );
        return null;
    }
}