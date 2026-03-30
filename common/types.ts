import {floorHeight, gameViewDimensions} from "./constant.ts";
import type Player from "../server/src/domain/Player.ts";
import type Projectile from "../server/src/domain/Projectile.ts";
import type Enemy from "../server/src/domain/Enemy.ts";
import type Bonus from "../server/src/domain/bonus/Bonus.ts";
import {Cursor} from "../server/src/domain/Cursor.ts";
import type Entity from "../server/src/domain/Entity.ts";
import type Hitbox from "../server/src/domain/Hitbox.ts";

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

    applyVector(vector: Vector, imageSize: Dimensions, isClamped = false): void {
        this.applyVectorHorizontally(vector, imageSize, isClamped);
        this.applyVectorVertically(vector, imageSize);
    }

    applyVectorHorizontally(vector: Vector, imageSize: Dimensions, isClamped: boolean): void {
        if (isClamped) {
            if (this.x + vector.x <= 0) {
                this.x = 1;
            } else if (this.x + vector.x > gameViewDimensions.width - imageSize.width) {
                this.x = gameViewDimensions.width - imageSize.width;
            } else {
                this.x += vector.x;
            }
        } else {
            this.x += vector.x;
        }
    }

    applyVectorVertically(vector: Vector, imageSize: Dimensions): void {
        this.y += vector.y;
        if (this.y <= 0) {
            console.log("y < 0")
            this.y = 1;
        } else if (this.y > gameViewDimensions.height - imageSize.height - floorHeight) {
            console.log("y > floorHeight - imageSize.height")
            this.y = gameViewDimensions.height - imageSize.height - floorHeight
        }
    }

    applyVectorExtended(vector: Vector, imageSize: Dimensions, hitbox: Hitbox, isClamped: boolean): void {
        this.x = hitbox.position.x;
        this.y = hitbox.position.y;
        this.applyVectorHorizontally(vector, imageSize, isClamped);
        this.applyVectorVertically(vector, imageSize);
    }

    getDistanceFrom(other: Coordinates2D): number {
        return Math.sqrt(Math.pow(this.x - other.x, 2) + Math.pow(this.y - other.y, 2));
    }

    static distanceBetween(pointA: Coordinates, pointB: Coordinates) {
        return Math.sqrt(Math.pow(pointB.x - pointA.x, 2) + Math.pow(pointB.y - pointA.y, 2));
    }
}

export class Vector implements Coordinates {
    x: number;
    y: number;

    constructor(x: number, y: number) {
        this.x = x;
        this.y = y;
    }

    static fromCoordinates(coordinates: Coordinates): Vector {
        return new Vector(coordinates.x, coordinates.y);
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
        if (norm !== 0) {
            this.x /= norm;
            this.y /= norm;
        }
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

    reduce(reducingFactor: number): Vector {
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

    static fromLook(look: Look): Vector {
        switch (look.direction) {
            case "right":
                return new Vector(1, 0);
            case "left":
                return new Vector(-1, 0);
            case "up-left":
                return new Vector(-0.1, -1);
            case "up-right":
                return new Vector(0.1, -1);
            case "down-left":
                return new Vector(-0.1, 1);
            case "down-right":
                return new Vector(0.1, 1);
            case "corner-top-left":
                return new Vector(-1, -1);
            case "corner-top-right":
                return new Vector(1, -1);
            case "corner-bottom-left":
                return new Vector(-1, 1);
            case "corner-bottom-right":
                return new Vector(1, 1);
        }
    }

    isNull(): boolean {
        return this.x === 0 && this.y === 0;
    }
}

export type Dimensions = {
    height: number;
    width: number;
};

export type LookDirection =
    "right"
    | "left"
    | "up-left"
    | "up-right"
    | "down-left"
    | "down-right"
    | "corner-top-left"
    | "corner-top-right"
    | "corner-bottom-left"
    | "corner-bottom-right";

export class Look {
    static directionArray: LookDirection[] = [
        "right",               // 0 to 30 deg
        "corner-top-right",    // 30 to 60 deg
        "up-right",            // 60 to 90 deg
        "up-left",             // 90 to 120 deg
        "corner-top-left",     // 120 to 150 deg
        "left",                // 150 to 180 deg
        "left",                // 180 to 210 deg
        "corner-bottom-left",  // 210 to 240 deg
        "down-left",           // 240 to 270 deg
        "down-right",          // 270 to 300 deg
        "corner-bottom-right", // 300 to 330 deg
        "right"                // 330 to 360 deg
    ];

    direction: LookDirection;

    constructor() {
        this.direction = "right";
    }
    static fromVector(vector: Vector): Look {
        const look = new Look();
        // Compute the angle in radians between 0 and 2 PI
        const angle = Math.atan2(vector.y, -vector.x) + Math.PI;
        // Map the angle to an index from 0 to 11 (30-degree increments)
        const index = Math.floor(angle / (Math.PI / 6)) % 12;

        look.direction = Look.directionArray[index];
        return look;
    }

    static fromMouse(origin: Coordinates, target: Coordinates | null) {
        if (target == null) return new Look();
        const vector = new Vector(target.x - origin.x, target.y - origin.y);
        return Look.fromVector(vector);
    }
}

export class GameEntities {
    activePlayers: Player[];
    inactivePlayers: Player[];
    enemies: Enemy[];
    bullets: Projectile[];
    bonus: Bonus[];
    cursor: Cursor;

    constructor(gameEntities?: GameEntities) {
        if (gameEntities) {
            this.activePlayers = gameEntities.activePlayers;
            this.inactivePlayers = gameEntities.inactivePlayers;
            this.enemies = gameEntities.enemies;
            this.bullets = gameEntities.bullets;
            this.bonus = gameEntities.bonus;
            this.cursor = gameEntities.cursor;
        } else {
            this.activePlayers = [];
            this.inactivePlayers = [];
            this.enemies = [];
            this.bullets = [];
            this.bonus = [];
            this.cursor = new Cursor();
        }
    }

    getInactivePlayers() {
        return this.inactivePlayers;
    }

    getActivePlayers() {
        return this.activePlayers;
    }

    getEnemies() {
        return this.enemies;
    }

    getBullets() {
        return this.bullets;
    }

    getBonus() {
        return this.bonus;
    }

    getCursor(): Cursor {
        return this.cursor;
    }

    addActivePlayer(player: Player) {
        this.activePlayers.push(player);
    }

    addInactivePlayer(player: Player) {
        this.inactivePlayers.push(player);
    }

    addBullet(bullet: Projectile) {
        this.bullets.push(bullet);
    }

    addEnemy(enemy: Enemy) {
        this.enemies.push(enemy);
    }

    addBonus(bonus: Bonus) {
        this.bonus.push(bonus)
    }

    setCursor(position: Coordinates) {
        this.cursor.setCoordinates(position);
    }

    removePlayer(pID: number) {
        this.activePlayers = this.activePlayers.filter(p => p.id !== pID);
        this.inactivePlayers = this.inactivePlayers.filter(p => p.id !== pID);
    }

    removeBonus(bonus: Bonus) {
        this.bonus = this.bonus.filter(b => b != bonus);
    }

    getPlayerById(id: number) {
        const active = this.activePlayers.find(player => player.id === id);
        const inactive = this.inactivePlayers.find(player => player.id === id);
        return active || inactive;
    }

    setActive(playerId: number) {
        const active = this.activePlayers.find(player => player.id === playerId);
        if (active) {
            console.error("Player already active:", playerId);
            return;
        }

        const inactive = this.inactivePlayers.find(player => player.id === playerId);


        if (!inactive) {
            console.error("Inactive player not found for ID:", playerId);
            console.log(this.inactivePlayers.map(player => player.id));
            return;
        }

        inactive.reset();
        this.inactivePlayers = this.inactivePlayers.filter(player => player.id !== playerId);
        this.activePlayers.push(inactive);
        console.log(`${this.activePlayers.length}/${this.inactivePlayers.length + this.activePlayers.length} players`)
        this.showPlayerIds();
    }

    setInactive(playerId: number){
        const inactive = this.inactivePlayers.find(player => player.id === playerId);
        if (inactive) {
            console.error("Player already inactive:", playerId);
            return;
        }

        const active = this.activePlayers.find(player => player.id === playerId);


        if (!active) {
            console.error("Active player not found for ID:", playerId);
            return;
        }

        this.activePlayers = this.activePlayers.filter(player => player.id !== playerId);
        this.inactivePlayers.push(active);
        console.log(`${this.activePlayers.length}/${this.inactivePlayers.length + this.activePlayers.length} players`)
        this.showPlayerIds();
    }

    private showPlayerIds() {
        let text: string = '';
        text += 'Active: ';
        this.activePlayers.forEach(player => {
            text += player.id + ' ';
        })
        text += '\nInactive: ';
        this.inactivePlayers.forEach(player => {
            text += player.id + ' ';
        })
        console.log(text);
    }

    reset(playerId: number) {
        this.setActive(playerId);
        if (this.activePlayers.length > 1) return;

        this.enemies = [];
        this.bullets = [];
        this.resetPlayers();
        this.inactivePlayers = this.inactivePlayers.filter(player => player.id !== playerId);
        this.bonus = [];
        this.cursor = new Cursor();
    }

    getPlayerCount() {
        return this.activePlayers.length;
    }

    hasNoPlayer() {
        return this.activePlayers.length === 0;
    }

    clearDead() {
        this.activePlayers.forEach(player => {
            if (player.isDead) {
                this.inactivePlayers.push(player);
            }
        })
        this.activePlayers = this.activePlayers.filter(player => !player.isDead);
        this.bullets = this.bullets.filter(bullet => !bullet.isDead);
        this.enemies = this.enemies.filter(enemy => !enemy.isDead);
        this.bonus = this.bonus.filter(b => !b.isDead);
    }

    resetPlayers() {
        if (this.activePlayers.length === 0) return;
        this.activePlayers.forEach(player => player.reset());
    }

    resetEnemies() {
        this.enemies = [];
    }
}

export class RNG {
    static randomInt(min: number, max: number): number {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    static randomProbability(probability: number) {
        return Math.random() < probability;
    }
}

export type DimensionsAndOffset = { dimensions: Dimensions, offset: Coordinates };

export interface HighScoreEntry {
    pseudos: string;
    score: number;
    date: string;
}

    /** * HELPER: Finds the closest player to the enemy.
     * Great for "Homing" or "Chase" logic.
     */
    export function getNearestPlayer(owner: Entity, players: Player[]): Player | null {
        if (players.length === 0) return null;
        return players.reduce((prev, curr) => {
            const distPrev = Coordinates2D.distanceBetween(owner.position, prev.position);
            const distCurr = Coordinates2D.distanceBetween(owner.position, curr.position);
            return distCurr < distPrev ? curr : prev;
        });
    }

