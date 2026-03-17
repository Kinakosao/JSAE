import {Vector} from "./types.ts";
import assert from 'node:assert/strict';
import {describe, it} from "node:test";

describe('Vector', () => {
    it('should add two vectors', () => {
        const v1 = new Vector(1, 2);
        const v2 = new Vector(2, 3);
        const expectedVector = new Vector(3, 5);
        assert.strictEqual(v1.add(v2).toString(), expectedVector.toString());
    });

    it('should normalize a 1D vector', () => {
        const v1 = new Vector(3, 0);
        const expectedVector = new Vector(1, 0);
        assert.strictEqual(v1.normalize().toString(), expectedVector.toString());
    });

    it('should normalize a 2D vector', () => {
        const v1 = new Vector(2, 2);
        const ExpectedVector = new Vector(Math.sqrt(2) / 2, Math.sqrt(2) / 2);
        assert.equal(v1.normalize().toString().substring(0,5),
            ExpectedVector.toString().substring(0,5));
    })
});