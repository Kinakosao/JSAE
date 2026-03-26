import {type Coordinates, Coordinates2D, Look, Vector} from "../../../common/types.ts";
import Entity from "./Entity.ts";
import {gameSpeed} from "../../../common/constant.ts";
import {KEYS} from "../../../common/constant.ts";
import type Bonus from "./bonus/Bonus.ts";

export default class PlayerData extends Entity {
    static SPAWN_LOCATION = new Coordinates2D(10, 360);
    static BASE_HEALTH = 3;
    static BASE_DAMAGE = 1;
    static AIR_RESISTANCE = 0.1;
    static BASE_COOLDOWN = 3;

    id: number;
    health: number;
    look: Look;
    shoots: boolean;
    baseDamage: number;
    cooldown: number;
    username: string;
    cooldownDuration: number;
    max_Player_Speed = gameSpeed / 3;
    activeBonus: Array<Bonus>;

    mouseTarget: Coordinates;
    keyboardKeys = new Map<string, boolean>();
    lastMovementWasKeyboard: boolean;
    lastKeyboardDirection: Vector;
    keyBoardSpeed: number;


    constructor(id: number) {
        super({dimensions: {width: 25, height: 80}, offset: {x: 10, y: 5}}, PlayerData.SPAWN_LOCATION);
        this.id = id;
        this.health = PlayerData.BASE_HEALTH;
        this.look = new Look();
        this.shoots = false;
        this.baseDamage = PlayerData.BASE_DAMAGE;
        this.cooldown = 0;
        this.username = "Player" + id;
        this.cooldownDuration = PlayerData.BASE_COOLDOWN

        this.mouseTarget = this.getCenter();
        this.initKeyboardKeys();
        this.lastMovementWasKeyboard = false;
        this.lastKeyboardDirection = new Vector(0, 0);
        this.keyBoardSpeed = 0;
        this.relocateHitbox();
        this.activeBonus = new Array<Bonus>();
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
        const travelDistance = Math.min(2 * distance / gameSpeed, this.max_Player_Speed);
        const moveVector = this.direction.normalize().multiply(travelDistance);
        this.position.applyVector(moveVector, this.dimensions, true);
        this.relocateHitbox();
        this.look = Look.fromVector(moveVector);

        this.lastMovementWasKeyboard = false;
        this.keyBoardSpeed = 0;
    }

    move(): void {
        this.keyBoardSpeed += gameSpeed * PlayerData.AIR_RESISTANCE;
        this.keyBoardSpeed = Math.min(this.keyBoardSpeed, this.max_Player_Speed);

        const moveVector = this.getKeyVector().multiply(this.keyBoardSpeed);
        this.position.applyVector(moveVector, this.dimensions, true);
        this.relocateHitbox();
        this.look = Look.fromVector(moveVector);

        this.lastMovementWasKeyboard = true;
        this.lastKeyboardDirection = this.getKeyVector();
    }

    inertia(): void {
        if (!this.lastMovementWasKeyboard) {
            return;
        }
        const inertiaVector = this.lastKeyboardDirection?.reduce(PlayerData.AIR_RESISTANCE) || new Vector(0, 0);
        this.lastKeyboardDirection = new Vector(inertiaVector.x, inertiaVector.y);
        this.position.applyVector(inertiaVector.multiply(this.keyBoardSpeed), this.dimensions, true);
        this.ensurePositionIsNotNull();
        this.relocateHitbox();
    }

    private ensurePositionIsNotNull(): void {
        if (this.position.x === null) {
            this.position.x = 0;
        }
        if (this.position.y === null) {
            this.position.y = 0;
        }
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
        return vector;
    }

    takeDamage(dmg: number) {
        this.health -= dmg;
        if (this.health <= 0) {
            this.destroy();
        }
    }

    applyDamage(damage: number): void {
        this.takeDamage(damage);
    }

    recoil(other: Entity): void {
        other.isDead = true;
        return;
    }

    reset(): void {
        this.position.set(PlayerData.SPAWN_LOCATION.x, PlayerData.SPAWN_LOCATION.y);
        this.direction = new Vector(0, 0);
        this.look = new Look();
        this.health = PlayerData.BASE_HEALTH;
        this.isDead = false;
        this.shoots = false;
        this.activeBonus = [];
        this.baseDamage = PlayerData.BASE_DAMAGE;
        this.mouseTarget = this.getCenter();
        this.initKeyboardKeys();
        this.relocateHitbox();
    }

    resetCooldown() {
        this.cooldown = this.cooldownDuration;
    }

    decreaseCooldown() {
        this.cooldown -= 1;
    }

    cooldownIsOver(): boolean {
        return this.cooldown <= 0;
    }

    disableCooldown() {
        this.cooldown = 0;
    }

    destroy() {
        this.health = 0;
        this.isDead = true;
        this.keyBoardSpeed = 0;
        this.mouseTarget = {x: -1000, y: -1000};
        this.resetKeyboardKeys();
        this.direction = new Vector(0, 0);
        this.position = new Coordinates2D(-1000, -1000);
        this.relocateHitbox();
    }

    resetKeyboardKeys() {
        this.keyboardKeys.forEach((_value, key, map) => {
            map.set(key, false);
        });
    }

    addBonus(bonus: Bonus) {
        this.activeBonus.push(bonus)
    }

    verrifyDuration() {
        this.activeBonus.forEach(bonus => {
            if (bonus.duration == 0) {
                bonus.clearEffect(this);
            }
        });
    }

    removeBonusUnactive() {
        this.activeBonus = this.activeBonus.filter(bonus => bonus.duration > 0);
    }
}