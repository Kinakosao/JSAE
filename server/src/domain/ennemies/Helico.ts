import Enemy from "../Enemy.ts";
import {Coordinates2D, RNG} from "../../../../common/types.ts";
import {canvasDimensions, ENEMY_SPAWN_X, floorHeight} from "../../../../common/constant.ts";
import Projectile from "../Projectile.ts";

export class Helico extends Enemy {

    static DIMENSIONS = {width: 180, height: 80};
    static HP = 10;
    static DAMAGE = 2;
    static TEXTURE = "heli";
    static SPAWN_HEIGHT = [50, canvasDimensions.height - floorHeight - 100];
    static SHOOT_PROBABILITY = 0.03

    constructor() {
        super(
            Helico.DIMENSIONS,
            new Coordinates2D(ENEMY_SPAWN_X, Enemy.getASpawnHeight(Helico.SPAWN_HEIGHT)),
            Helico.HP,
            Helico.DAMAGE,
            Helico.TEXTURE
        );
    }

    attemptShoot(): Projectile | null {
        if (RNG.randomProbability(Helico.SHOOT_PROBABILITY))
            return new Projectile(
                this.getHitboxCenter(),
                1,
                false
            );
        return null;
    }
}