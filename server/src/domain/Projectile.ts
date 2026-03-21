import {type Coordinates, Vector} from "../../../common/types.ts";
import Entity from "./Entity.ts";

export default class Projectile extends Entity {
    static DIMENSIONS = {width: 20, height: 12};

    damage: number;
    isFriendly: boolean;
    speed: number;

    constructor(position: Coordinates, direction: Vector, damage: number, isFriendly: boolean, speed: number = 20) {
        super(Projectile.DIMENSIONS, position, direction);
        this.damage = damage;
        this.isFriendly = isFriendly
        this.speed = speed;
    }

    applyDamage(_damage: number) {
        this.isDead = true;
    }

    recoil(other: Entity): void {
        other.applyDamage(this.damage);
    }

    static copyOf(projectile: Projectile): Projectile {
        return new Projectile(projectile.position, projectile.direction, projectile.damage, projectile.isFriendly);
    }

    applyVector(): void {
        this.direction = this.direction.normalize().multiply(this.speed);
        this.position.applyVector(this.direction, this.dimensions);
        this.relocateHitbox();
    }
}