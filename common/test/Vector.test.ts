import {Vector} from "../types.ts";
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
    });

    it( 'should multiply a 2D vector by a scalar', () => {
        const v1 = new Vector(3, 4);
        const scalar = 2;
        const ExpectedVector = new Vector(6, 8);
        assert.strictEqual(v1.multiply(scalar).toString(), ExpectedVector.toString());
    });

    it('should remove a vector from another', () => {
        const v1 = new Vector(3, 4);
        const v2 = new Vector(2, 5);
        const ExpectedVector = new Vector(1, -1);
        assert.strictEqual(v1.remove(v2).toString(), ExpectedVector.toString());
    });

    it('should return the norm of a 1D vector', () => {
        const v1 = new Vector(3, 0);
        const ExpectedNorm = 3;
        assert.strictEqual(v1.getNorm(), ExpectedNorm);
    });

    it ('should return the norm of a 2D vector', () => {
        const v1 = new Vector(3, 4);
        const ExpectedNorm = 5;
        assert.strictEqual(v1.getNorm(), ExpectedNorm);
    });

    it ('should return the same for adding x and substracting -x', () => {
        let v1 = new Vector(3, 4);
        const v2 = new Vector(-3, -4);
        const v3 = v1.add(v2);
        v1 = new Vector(3, 4);
        const v4 = v1.remove(v2.multiply(-1));
        const ExpectedVector = new Vector(0, 0);
        assert.strictEqual(v3.toString(), ExpectedVector.toString());
        assert.strictEqual(v4.toString(), ExpectedVector.toString());
    });

    it('should return a null vector (0,0)', () => {
        const v1 = new Vector(0.1, 0.1);
        const ExpectedVector = new Vector(0, 0);
        assert.strictEqual(v1.reduce(0.2).toString(), ExpectedVector.toString());
    });

    it('should return a vector (1,0)', () => {
        const v1 = new Vector(1.2, 0);
        const ExpectedVector = new Vector(1, 0);
        assert.strictEqual(v1.reduce(0.2).toString(), ExpectedVector.toString());
    });

    it ('should return a vector (0,1)', () => {
        const v1 = new Vector(0, 1.2);
        const ExpectedVector = new Vector(0, 1);
        assert.strictEqual(v1.reduce(0.2).toString(), ExpectedVector.toString());
    });

    it('should return a vector (1,1)', () => {
        const v1 = new Vector(1.2, 1.2);
        const ExpectedVector = new Vector(1, 1);
        assert.strictEqual(v1.reduce(0.2).toString(), ExpectedVector.toString());
    });

    it('should return a null vector (0,0) from a null vector', () => {
        const v1 = new Vector(0, 0);
        const ExpectedVector = new Vector(0,0);
        assert.strictEqual(v1.reduce(0.2).toString(), ExpectedVector.toString());
    });
});