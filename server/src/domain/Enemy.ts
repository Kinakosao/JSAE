import {Coordinates2D, type Dimensions, type DimensionsAndOffset} from "../../../common/types.ts";
import Entity from "./Entity.ts";
import Projectile from "./Projectile.ts";
import {BehaviorManager} from "./ai/BehaviorManager.ts";
import type PlayerData from "./PlayerData.ts";
import type {AIBehavior} from "./ai/AIBehavior.ts";

export default abstract class Enemy extends Entity {

    hp: number
    damage: number;
    texture: string;
    projectiles: Projectile[];
    behaviorManager: BehaviorManager;

    protected constructor(dimensionsInfo: Dimensions | DimensionsAndOffset, coordinates: Coordinates2D, hp: number, damage: number, texture: string, behaviors: AIBehavior[]) {
        super(dimensionsInfo, coordinates);
        this.hp = hp;
        this.damage = damage;
        this.texture = texture;
        this.projectiles = [];
        this.behaviorManager = new BehaviorManager(behaviors);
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

    addProjectile(projectile: Projectile) {
        this.projectiles.push(projectile);
    }

    clearProjectiles() {
        this.projectiles = [];
    }

    applyBehavior(delta: number, players: PlayerData[]) {
        this.behaviorManager.update(this, delta, players);
    }
}