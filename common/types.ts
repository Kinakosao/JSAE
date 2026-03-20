import {canvasDimensions, floorHeight} from "./constant.ts";
import type PlayerData from "../server/src/domain/PlayerData.ts";
import type Projectile from "../server/src/domain/Projectile.ts";
import type Enemy from "../server/src/domain/Enemy.ts";
import {Tank} from "../server/src/domain/ennemies/Tank.ts";
import {Plane} from "../server/src/domain/ennemies/Plane.ts";
import {Bipede} from "../server/src/domain/ennemies/Bipede.ts";
import {Helico} from "../server/src/domain/ennemies/Helico.ts";

export interface Coordinates {
    x: number;
    y: number;
}

export class Coordinates2D implements Coordinates {
    x: number;
    y: number;

    constructor(x: number, y: number) {
        this.x = x;
        this.y = y;
    }

    set(x: number, y: number) {
        this.x = x;
        this.y = y;
    }

    static fromCoordinates(coordinates: Coordinates): Coordinates2D {
        return new Coordinates2D(coordinates.x, coordinates.y);
    }

    toString(): string {
        return `(${this.x}, ${this.y})`;
    }

    applyVector(vector: Vector, imageSize: Dimensions): void {
        this.applyVectorHorizontally(vector, imageSize);
        this.applyVectorVertically(vector, imageSize);
    }

    applyVectorHorizontally(vector: Vector, imageSize: Dimensions): void {
        // right
        if (vector.x > 0 && this.x < canvasDimensions.width - imageSize.width)
            this.x += vector.x;
        // left
        else if (vector.x < 0 && this.x > 0)
            this.x += vector.x;
    }

    applyVectorVertically(vector: Vector, imageSize: Dimensions): void {
        // down
        if (vector.y > 0 && this.y < canvasDimensions.height - imageSize.height - floorHeight)
            this.y += vector.y;
        // up
        else if (vector.y < 0 && this.y > 0)
            this.y += vector.y;
    }

    getDistanceFrom(other: Coordinates2D): number {
        return Math.sqrt(Math.pow(this.x - other.x, 2) + Math.pow(this.y - other.y, 2));
    }
}

export class Vector implements Coordinates {
    x: number;
    y: number;

    constructor(x: number, y: number) {
        this.x = x;
        this.y = y;
    }

    toString(): string {
        return `[${this.x}, ${this.y}]`;
    }

    add(vector: Vector): Vector {
        this.x += vector.x;
        this.y += vector.y;
        return this;
    }

    normalize(): Vector {
        const norm = Math.sqrt(this.x * this.x + this.y * this.y);
        this.x /= norm;
        this.y /= norm;
        return this;
    }

    multiply(scalar: number): Vector {
        this.x *= scalar;
        this.y *= scalar;
        return this;
    }

    getNorm(): number {
        return Math.sqrt(this.x * this.x + this.y * this.y);
    }

    remove(vector: Vector): Vector {
        this.x -= vector.x;
        this.y -= vector.y;
        return this;
    }

    reduce(reducingFactor: number): Vector{
        if (this.x === 0 && this.y === 0) return this;

        if (Math.abs(this.x) < reducingFactor) {
            this.x = 0;
        }

        if (Math.abs(this.y) < reducingFactor) {
            this.y = 0;
        }

        if (this.x < reducingFactor * -1) this.x += reducingFactor;
        if (this.x > reducingFactor) this.x -= reducingFactor;
        if (this.y < reducingFactor * -1) this.y += reducingFactor;
        if (this.y > reducingFactor) this.y -= reducingFactor;

        return this;
    }
}

export type Dimensions = {
    height: number;
    width: number;
};

export type LookDirection =
    "right"
    | "left"
    | "up"
    | "down"
    | "top-left"
    | "top-right"
    | "bottom-left"
    | "bottom-right";

export class Look {
    direction: LookDirection;

    constructor() {
        this.direction = "right";
    }

    applyVector(vector: Vector): void {
        // right - up / down
        if (vector.x > 0) {
            if (vector.y > 0) {
                this.direction = "top-right";
            } else if (vector.y < 0) {
                this.direction = "bottom-right";
            } else
                this.direction = "right";
            // left - up / down
        } else if (vector.x < 0) {
            if (vector.y > 0) {
                this.direction = "top-left";
            } else if (vector.y < 0) {
                this.direction = "bottom-left";
            } else
                this.direction = "left";
            // up / down
        } else {
            if (vector.y > 0) {
                this.direction = "up";
            } else if (vector.y < 0) {
                this.direction = "down";
            }
        }
    }
}

export class GameEntities {
    players: PlayerData[];
    enemies: Enemy[];
    bullets: Projectile[];

    constructor(gameEntities?: GameEntities) {
        if (gameEntities) {
            this.players = gameEntities.players;
            this.enemies = gameEntities.enemies;
            this.bullets = gameEntities.bullets;
        } else {
            this.players = [];
            this.enemies = [];
            this.bullets = [];
        }
    }

    getPlayers() {
        return this.players;
    }

    getEnemies() {
        return this.enemies;
    }

    getBullets() {
        return this.bullets;
    }

    addPlayer(player: PlayerData) {
        this.players.push(player);
    }

    addBullet(bullet: Projectile) {
        this.bullets.push(bullet);
    }

    addEnemy(enemy: Enemy) {
        this.enemies.push(enemy);
    }

    removePlayer(pID: number) {
        this.players = this.players.filter(p => p.id !== pID);
    }

    getPlayerById(id: number) {
        return this.players.find(player => player.id === id);
    }

    reset() {
        this.enemies = [];
        this.bullets = [];
        this.players.forEach((p) => {
            p.reset();
        });
    }

    getPlayerCount() {
        return this.players.length;
    }

    hasNoPlayer() {
        return this.players.length === 0;
    }

    clearDead() {
        this.bullets = this.bullets.filter(bullet => !bullet.isDead);
        this.enemies = this.enemies.filter(enemy => !enemy.isDead);
    }

    resetPlayers() {
        this.players.forEach(player => player.reset());
    }
}

type EnemyConstructor = new (...args: any[]) => Enemy;
export const ENEMY_TYPES: EnemyConstructor[] = [Tank, Plane, Bipede, Helico];

export class RNG {
    static randomInt(min: number, max: number): number {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }
    static randomProbability(probability: number) {
        return Math.random() < probability;
    }
}