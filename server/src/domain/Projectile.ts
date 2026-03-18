import {type Coordinates, type Dimensions, Vector} from "../../../common/types.ts";
import Entity from "./Entity.ts";

export default class Projectile extends Entity {
    damage: number;

    constructor(dimensions: Dimensions, coordinates: Coordinates, damage: number) {
        super(dimensions, coordinates, new Vector(20, 0));
        this.damage = damage;
    }

    hasTouch(other: Entity): boolean {
        // TODO: update the inheritance to avoid instanceof
        if (other instanceof Projectile) {
            return false;
        }
        return this.hitbox.isColliding(other.hitbox);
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