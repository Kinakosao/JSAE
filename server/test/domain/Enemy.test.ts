import { describe, it, beforeEach } from "node:test";
import assert from "node:assert/strict";
import Enemy from "../../src/domain/Enemy.ts";
import { Coordinates2D } from "../../../common/types.ts";
import Projectile from "../../src/domain/Projectile.ts";

class FakeBehaviorManager {
    updated = false;
    update(enemy: Enemy, delta: number, players: any[]) {
        this.updated = true;
    }
}

class TestEnemy extends Enemy {
    isDead = false; // ← correction : initialiser isDead

    constructor() {
        super(
            { width: 10, height: 10 },
            new Coordinates2D(0, 0),
            10,
            5,
            "TestEnemy",
            "texture",
            []
        );
        this.behaviorManager = new FakeBehaviorManager() as any;
    }

    destroy() {
        this.hp = 0;
        this.isDead = true;
    }
}

// 🔹 Fake Player minimal
class FakePlayer {
    hp = 10;
    isDead = false;
    applyDamage(d: number) { this.hp -= d; }
    recoil(enemy: Enemy) { this.isDead = true; }
}

describe("Enemy", () => {

    let enemy: TestEnemy;
    let player: FakePlayer;

    beforeEach(() => {
        enemy = new TestEnemy();
        player = new FakePlayer();
    });

    it("should initialize correctly", () => {
        assert.equal(enemy.hp, 10);
        assert.equal(enemy.damage, 5);
        assert.equal(enemy.assetName, "testenemy");
        assert.equal(enemy.projectiles.length, 0);
        assert.equal(enemy.isDead, false); // on peut vérifier isDead dès le départ
    });

    it("should take damage and die", () => {
        enemy.takeDamage(5);
        assert.equal(enemy.hp, 5);
        assert.equal(enemy.isDead, false);

        enemy.takeDamage(10);
        assert.equal(enemy.hp, 0);
        assert.equal(enemy.isDead, true); // maintenant ça passe
    });

    it("should apply damage via applyDamage", () => {
        enemy.applyDamage(3);
        assert.equal(enemy.hp, 7);
    });

    it("should apply behavior", () => {
        (enemy.behaviorManager as any).updated = false;
        enemy.applyBehavior(0.1, [player as any]);
        assert.equal((enemy.behaviorManager as any).updated, true);
    });

    it("should generate spawn height within interval", () => {
        const min = 5, max = 15;
        for (let i = 0; i < 20; i++) {
            const height = Enemy.getASpawnHeight([min, max]);
            assert.ok(height >= min && height < max);
        }
    });

    it("should spawn bonus or return null safely", () => {
        try {
            const bonus = enemy.spawnBonus();
            assert.ok(bonus === null || typeof bonus === "object");
        } catch (e) {
            assert.fail("spawnBonus should not throw");
        }
    });

});