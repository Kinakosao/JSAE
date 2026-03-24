import {Vector} from "../../../../common/types.ts";
import type Projectile from "../Projectile.ts";
import Enemy from "../Enemy.ts";
import Entity from "../Entity.ts";

export default class AIAction {
    direction: Vector;
    projectiles?: Projectile[];

    constructor(direction: Vector, projectiles?: Projectile[]) {
        this.direction = direction;
        this.projectiles = projectiles;
    }

    apply(entity: Entity): void {
        entity.applyVector(this.direction);
        if (this.projectiles && entity instanceof Enemy) {
            this.projectiles.forEach(bullet => {
                bullet.position = entity.getHitboxCenter();0
                entity.addProjectile(bullet)
            });
        }
    }
}