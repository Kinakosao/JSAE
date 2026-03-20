import {type Coordinates, Coordinates2D, Look, Vector} from "../../../common/types.ts";
import Entity from "./Entity.ts";
import {gameSpeed} from "../../../common/constant.ts";
import {KEYS} from "../../../common/constant.ts";

export default class PlayerData extends Entity {
    static SPAWN_LOCATION = new Coordinates2D(10, 360);
    static BASE_HEALTH = 3;
    static BASE_DAMAGE = 10;
    static MAX_PLAYER_SPEED = 14;

    id: number;
    health: number;
    look: Look;
    shoots: boolean;
    baseDamage: number;
    mouseTarget: Coordinates;
    keyboardKeys = new Map<string, boolean>();


    constructor(id: number) {
        super({width: 43, height: 80}, PlayerData.SPAWN_LOCATION);
        this.id = id;
        this.health = PlayerData.BASE_HEALTH;
        this.look = new Look();
        this.shoots = false;
        this.baseDamage = PlayerData.BASE_DAMAGE;
        this.mouseTarget = this.getCenter();
        this.initKeyboardKeys();
    }

    override applyVector(vector: Vector): void {
        super.applyVector();
        this.look.applyVector(vector);
    }

    getGunPosition(): Coordinates {
        return {x: this.position.x + 45, y: this.position.y + 30};
    }

    getCenter(): Coordinates {
        return {x: this.position.x + this.dimensions.width / 2, y: this.position.y + this.dimensions.height / 2};
    }

    hasMouseTarget(): boolean {
        return this.mouseTarget.x !== this.position.x && this.mouseTarget.y !== this.position.y;
    }

    fromCenter(center: Coordinates2D): Coordinates2D {
        return new Coordinates2D(center.x - this.dimensions.width / 2, center.y - this.dimensions.height / 2);
    }

    moveToCursor(): void {
        const target = Coordinates2D.fromCoordinates(this.mouseTarget);
        const playerCenter = Coordinates2D.fromCoordinates(this.getCenter());
        const distance = playerCenter.getDistanceFrom(target);

        if (distance < 1) {
            const newPos = this.fromCenter(target);
            this.position.set(newPos.x, newPos.y);
            this.direction = new Vector(0, 0);
            return;
        }
        const travelDistance = Math.min(distance / gameSpeed, PlayerData.MAX_PLAYER_SPEED);
        const moveVector = this.direction.normalize().multiply(travelDistance);
        this.position.applyVector(moveVector, this.dimensions);
        this.relocateHitbox();
    }

    move(): void {
        const moveVector = this.getKeyVector().multiply(gameSpeed);
        this.position.applyVector(moveVector, this.dimensions);
        this.relocateHitbox();
    }

    private initKeyboardKeys(): void {
        KEYS.forEach((key) => {
            this.keyboardKeys.set(key, false);
        })
    }

    hasKeyboardDirection(): boolean {
        for (const value of this.keyboardKeys.values()) {
            if (value) return true;
        }
        return false;
    }

    getKeyVector(): Vector {
        let vector = new Vector(0, 0);
        if (this.keyboardKeys.get(KEYS[0])) {
            vector.y -= 1;
        }
        if (this.keyboardKeys.get(KEYS[1])) {
            vector.y += 1;
        }
        if (this.keyboardKeys.get(KEYS[2])) {
            vector.x -= 1;
        }
        if (this.keyboardKeys.get(KEYS[3])) {
            vector.x += 1;
        }
        return vector.normalize();
    }

    takeDamage(dmg: number) {
        this.health -= dmg;
        if (this.health <= 0) {
            this.isDead = true;
        }
        if (this.isDead) {
            this.position = new Coordinates2D(-1000, -1000);
        }
    }

    applyDamage(damage: number): void {
        this.takeDamage(damage);
    }

    recoil(other: Entity): void {
        other.isDead=true;
        return;
    }

    reset(): void {
        this.position.set(PlayerData.SPAWN_LOCATION.x, PlayerData.SPAWN_LOCATION.y);
        this.direction = new Vector(0, 0);
        this.look = new Look();
        this.health = PlayerData.BASE_HEALTH;
        this.isDead = false;
        this.shoots = false;
        this.baseDamage = PlayerData.BASE_DAMAGE;
        this.mouseTarget = this.getCenter();
        this.initKeyboardKeys();
    }
}