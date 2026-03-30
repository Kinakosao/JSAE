import {describe, it} from "node:test";
import Hitbox from "../../src/domain/Hitbox.ts";
import {Coordinates2D} from "../../../common/types.ts";
import assert from "node:assert/strict";

describe('Hitbox', () => {
    it('should detect a collision', () => {
        const h1 = new Hitbox(new Coordinates2D(0, 0), {width: 10, height: 10});
        const h2 = new Hitbox(new Coordinates2D(5, 5), {width: 10, height: 10});
        assert.equal(h1.isColliding(h2), true);
        assert.equal(h2.isColliding(h1), true);
    });

    it('should detect a collision with nested hitbox', () => {
        const h1 = new Hitbox(new Coordinates2D(0, 0), {width: 10, height: 10});
        const h2 = new Hitbox(new Coordinates2D(5, 5), {width: 3, height: 3});

        assert.equal(h1.isColliding(h2), true);
        assert.equal(h2.isColliding(h1), true);
    });

    it('should not detect a collision on horizontal axis', () => {
        const h1 = new Hitbox(new Coordinates2D(0, 0), {width: 10, height: 10});
        const h2 = new Hitbox(new Coordinates2D(100, 0), {width: 10, height: 10});

        assert.equal(h1.isColliding(h2), false);
        assert.equal(h2.isColliding(h1), false);
    });

    it ('should not detect a collision on vertical axis', () => {
        const h1 = new Hitbox(new Coordinates2D(0, 0), {width: 10, height: 10});
        const h3 = new Hitbox(new Coordinates2D(0, 100), {width: 10, height: 10});

        assert.equal(h1.isColliding(h3), false);
        assert.equal(h3.isColliding(h1), false);
    })

    it ('should detect a point inside the hitbox', () => {
        const h1 = new Hitbox(new Coordinates2D(0, 0), {width: 10, height: 10});
        const p1 = new Coordinates2D(5, 5);
        assert.equal(h1.isInside(p1), true);
    });

    it ('should not detect a point outside the hitbox', () => {
        const h1 = new Hitbox(new Coordinates2D(0, 0), {width: 10, height: 10});
        const p1 = new Coordinates2D(5, 25);
        const p2 = new Coordinates2D(25, 5);
        assert.equal(h1.isInside(p1), false);
        assert.equal(h1.isInside(p2), false);
    });
});