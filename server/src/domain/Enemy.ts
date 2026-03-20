import {Coordinates2D, type Dimensions} from "../../../common/types.ts";
import Entity from "./Entity.ts";
import Projectile from "./Projectile.ts";

export default abstract class Enemy extends Entity {

    hp: number
    damage: number;
    texture: string;

    protected constructor(dimensions: Dimensions, coordinates: Coordinates2D, hp: number, damage: number, texture: string) {
        super(dimensions, coordinates);
        this.hp = hp;
        this.damage = damage;
        this.texture = texture;
    }

    takeDamage(dmg: number) {
        this.hp -= dmg;
        if (this.hp <= 0) {
            this.isDead = true;
        }
    }

    applyCollision(other: Entity): void {
        if (other instanceof Projectile && !other.isFriendly) return; 
        other.applyDamage(this.damage);
        other.recoil(this);
    }

    applyDamage(damage: number): void {
        this.takeDamage(damage);
    }

    recoil(other: Entity): void {
        other.applyDamage(this.damage);
    }

    static getASpawnHeight(interval: number[]): number {
        return Math.floor(Math.random() * (interval[1] - interval[0])) + interval[0];
    }

    abstract attemptShoot(): Projectile | null;
}