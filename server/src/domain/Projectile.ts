import {type Coordinates, Vector} from "../../../common/types.ts";
import Entity from "./Entity.ts";

export default class Projectile extends Entity {
    static DIMENSIONS = {width: 20, height: 12};

    damage: number;
    isFriendly: boolean;

    constructor(coordinates: Coordinates, damage: number, isFriendly: boolean) {
        super(Projectile.DIMENSIONS, coordinates, new Vector(20, 0));
        this.damage = damage;
        this.isFriendly = isFriendly;
        if (!isFriendly)
            this.direction.x *= -1;
    }

    destroy(): void {
        this.isDead = true;
        this.position.x = -1000;
        this.position.y = -1000;
    }

    applyDamage(_damage: number) {
        this.isDead = true;
    }

    recoil(other: Entity): void {
        other.applyDamage(this.damage);
    }
}