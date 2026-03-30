import { describe, it } from "node:test";
import assert from "node:assert/strict";
import Projectile from "../../src/domain/Projectile.ts";
import Entity from "../../src/domain/Entity.ts";
import { Vector } from "../../../common/types.ts";


class FakeEntity extends Entity {
    damageReceived = 0;

    constructor() {
        super({ width: 10, height: 10 }, { x: 0, y: 0 }, new Vector(0, 0));
    }

    applyDamage(damage: number): void {
        this.damageReceived += damage;
    }

    recoil(other: Entity): void {
        // No-op for fake entity
    }
}

describe("Projectile", () => {

    it("should create a projectile with correct properties", () => {
        const position = { x: 0, y: 0 };
        const direction = new Vector(1, 0);

        const projectile = new Projectile(position, direction, 10, true, 5);

        assert.equal(projectile.damage, 10);
        assert.equal(projectile.isFriendly, true);
        assert.equal(projectile.speed, 5);
    });

    it("should mark projectile as dead when applyDamage is called", () => {
        const projectile = new Projectile({ x: 0, y: 0 }, new Vector(1, 0), 10, true);

        projectile.applyDamage(5);

        assert.equal(projectile.isDead, true);
    });

    it("should apply recoil damage to another entity", () => {
        const projectile = new Projectile({ x: 0, y: 0 }, new Vector(1, 0), 15, true);
        const target = new FakeEntity();

        projectile.recoil(target);

        assert.equal(target.damageReceived, 15);
    });

    it("should copy a projectile correctly", () => {
        const original = new Projectile({ x: 1, y: 2 }, new Vector(2, 3), 20, false);

        const copy = Projectile.copyOf(original);

        assert.notEqual(copy, original); // objet différent
        assert.equal(copy.damage, original.damage);
        assert.equal(copy.isFriendly, original.isFriendly);
        assert.equal(copy.position.x, original.position.x);
        assert.equal(copy.position.y, original.position.y);
    });

    it("should normalize direction and apply speed in applyVector", () => {
        const projectile = new Projectile(
            { x: 0, y: 0 },
            new Vector(3, 0), // pas normalisé
            10,
            true,
            10
        );

        projectile.applyVector();

        // direction doit être normalisée * speed => (1,0) * 10
        assert.equal(projectile.direction.x, 10);
        assert.equal(projectile.direction.y, 0);
    });

    it("should move the projectile when applyVector is called", () => {
        const projectile = new Projectile(
            { x: 0, y: 0 },
            new Vector(1, 0),
            10,
            true,
            5
        );

        projectile.applyVector();

        assert.ok(projectile.position.x !== 0);
    });

});