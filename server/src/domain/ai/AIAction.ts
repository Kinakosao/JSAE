import {Vector} from "../../../../common/types.ts";
import type Projectile from "../Projectile.ts";
import type Enemy from "../Enemy.ts";

export default class AIAction {
    direction: Vector;
    projectiles?: Projectile[];

    constructor(direction: Vector, projectiles?: Projectile[]) {
        this.direction = direction;
        this.projectiles = projectiles;
    }

    apply(enemy: Enemy): void {
        enemy.applyVector(this.direction);
        if (this.projectiles) {
            this.projectiles.forEach(bullet => {
                bullet.position = enemy.getHitboxCenter();
                enemy.addProjectile(bullet)
            });
        }
    }
}