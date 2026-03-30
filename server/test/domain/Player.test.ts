import { describe, it, beforeEach } from "node:test";
import assert from "node:assert/strict";
import Player from "../../src/domain/Player.ts";
import { Vector } from "../../../common/types.ts";


class FakeBonus {
    applied = false;
    cleared = false;
    over = false;

    applyBonus(player: Player) {
        this.applied = true;
    }

    clearEffect(player: Player) {
        this.cleared = true;
    }

    isOver() {
        return this.over;
    }
}

describe("Player", () => {

    let player: Player;

    beforeEach(() => {
        player = new Player(1);
    });

    it("should initialize with default values", () => {
        assert.equal(player.id, 1);
        assert.equal(player.health, Player.BASE_HEALTH);
        assert.equal(player.isDead, false);
        assert.equal(player.shoots, false);
    });

    it("should detect mouse target", () => {
        assert.equal(player.hasMouseTarget(), false);

        player.mouseTarget = { x: 10, y: 10 };

        assert.equal(player.hasMouseTarget(), true);
    });

    it("should take damage and die", () => {
        player.takeDamage(10);

        assert.equal(player.isDead, true);
        assert.equal(player.health <= 0, true);
    });

    it("should apply damage via applyDamage", () => {
        player.applyDamage(1);

        assert.equal(player.health, Player.BASE_HEALTH - 1);
    });

    it("should recoil and kill other entity", () => {
        const other = new Player(2);

        player.recoil(other);

        assert.equal(other.isDead, true);
    });

    it("should reset correctly", () => {
        player.takeDamage(2);
        player.shoots = true;

        player.reset();

        assert.equal(player.health, Player.BASE_HEALTH);
        assert.equal(player.isDead, false);
        assert.equal(player.shoots, false);
    });

    it("should handle cooldown", () => {
        player.resetCooldown();

        assert.equal(player.cooldown, player.cooldownDuration);

        player.decreaseCooldown();
        assert.equal(player.cooldown, player.cooldownDuration - 1);

        player.disableCooldown();
        assert.equal(player.cooldown, 0);

        assert.equal(player.cooldownIsOver(), true);
    });

    it("should destroy player", () => {
        player.destroy();

        assert.equal(player.isDead, true);
        assert.equal(player.health, 0);
        assert.equal(player.position.x, -1000);
    });

    it("should detect keyboard direction", () => {
        assert.equal(player.hasKeyboardDirection(), false);

        const key = Array.from(player.keyboardKeys.keys())[0];
        player.keyboardKeys.set(key, true);

        assert.equal(player.hasKeyboardDirection(), true);
    });

    it("should compute key vector", () => {
        const keys = Array.from(player.keyboardKeys.keys());

        player.keyboardKeys.set(keys[3], true); // droite

        const vector = player.getKeyVector();

        assert.equal(vector.x, 1);
    });

    it("should move player with keyboard", () => {
        const initialX = player.position.x;

        const key = Array.from(player.keyboardKeys.keys())[3];
        player.keyboardKeys.set(key, true);

        player.move();

        assert.notEqual(player.position.x, initialX);
    });

    it("should apply inertia", () => {
        player.lastMovementWasKeyboard = true;
        player.lastKeyboardDirection = new Vector(1, 0);
        player.keyBoardSpeed = 5;

        const initialX = player.position.x;

        player.inertia();

        assert.notEqual(player.position.x, initialX);
    });

    it("should not apply inertia if no keyboard movement", () => {
        player.lastMovementWasKeyboard = false;

        const initialX = player.position.x;

        player.inertia();

        assert.equal(player.position.x, initialX);
    });

    it("should move to cursor", () => {
        player.mouseTarget = { x: 100, y: 100 };
        player.isMovingToTarget = true;
        player.direction = new Vector(1, 0);

        const initialX = player.position.x;

        player.moveToCursor();

        assert.notEqual(player.position.x, initialX);
    });

    it("should add and remove bonus", () => {
        const bonus = new FakeBonus();

        player.addBonus(bonus as any);

        assert.equal(player.activeBonus.length, 1);
        assert.equal(bonus.applied, true);

        bonus.over = true;

        player.removeExpiredBonuses();

        assert.equal(player.activeBonus.length, 0);
        assert.equal(bonus.cleared, true);
    });

});