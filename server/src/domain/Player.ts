import {type Coordinates, Coordinates2D, Look, Vector} from "../../../common/types.ts";
import Entity from "./Entity.ts";
import {gameSpeed, KEYS} from "../../../common/constant.ts";
import type Bonus from "./bonus/Bonus.ts";
import {LoopManager} from "../LoopManager.ts";

export default class Player extends Entity {
    static SPAWN_LOCATION = new Coordinates2D(10, 360);
    static BASE_HEALTH = 3;
    static BASE_DAMAGE = 1;
    static AIR_RESISTANCE = 0.1;
    static BASE_COOLDOWN = 3;
    static BASE_SPEED = gameSpeed / 3;

    id: number;
    health: number;
    look: Look;
    shoots: boolean;
    baseDamage: number;
    cooldown: number;
    username: string;
    cooldownDuration: number;
    max_Player_Speed = Player.BASE_SPEED;
    activeBonus: Array<Bonus>;

    mouseTarget: Coordinates | null;
    keyboardKeys = new Map<string, boolean>();
    lastMovementWasKeyboard: boolean;
    lastKeyboardDirection: Vector;
    keyBoardSpeed: number;
    isMovingToTarget: boolean;


    constructor(id: number) {
        super({dimensions: {width: 25, height: 80}, offset: {x: 40, y: 5}}, Player.SPAWN_LOCATION);
        this.id = id;
        this.health = Player.BASE_HEALTH;
        this.look = new Look();
        this.shoots = false;
        this.baseDamage = Player.BASE_DAMAGE;
        this.cooldown = 0;
        this.username = "Player" + id;
        this.cooldownDuration = Player.BASE_COOLDOWN

        this.mouseTarget = null;
        this.isMovingToTarget = false;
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

    hasMouseTarget(): boolean {
        return this.mouseTarget !== null;
    }

    moveToCursor(): void {
        if (!this.isMovingToTarget || !this.hasMouseTarget()) return;

        const target = Coordinates2D.fromCoordinates(this.mouseTarget!);
        const playerCenter = Coordinates2D.fromCoordinates(this.getHitboxCenter());
        const distance = playerCenter.getDistanceFrom(target);

        const travelDistance = Math.min(2 * distance / gameSpeed, this.max_Player_Speed);
        const moveVector = this.direction.normalize().multiply(travelDistance);
        this.makePlayerMove(moveVector, false);

        this.lastMovementWasKeyboard = false;
        this.keyBoardSpeed = 0;
    }

    move(): void {
        this.keyBoardSpeed += gameSpeed * Player.AIR_RESISTANCE;
        this.keyBoardSpeed = Math.min(this.keyBoardSpeed, this.max_Player_Speed);

        const moveVector = this.getKeyVector().multiply(this.keyBoardSpeed);
        this.makePlayerMove(moveVector, true)

        this.lastMovementWasKeyboard = true;
        this.lastKeyboardDirection = this.getKeyVector();
    }

    inertia(): void {
        if (!this.lastMovementWasKeyboard) {
            return;
        }
        const inertiaVector = this.lastKeyboardDirection?.reduce(Player.AIR_RESISTANCE) || new Vector(0, 0);
        if (inertiaVector.isNull()) return;
        this.lastKeyboardDirection = new Vector(inertiaVector.x, inertiaVector.y);
        this.makePlayerMove(inertiaVector.multiply(this.keyBoardSpeed), true);
    }

    ensurePositionIsNotNull(): void {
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
        this.position.set(Player.SPAWN_LOCATION.x, Player.SPAWN_LOCATION.y);
        this.direction = new Vector(0, 0);
        this.look = new Look();
        this.health = Player.BASE_HEALTH;
        this.isDead = false;
        this.shoots = false;
        this.activeBonus.forEach(bonus => bonus.clearEffect(this));
        this.activeBonus = [];
        this.baseDamage = Player.BASE_DAMAGE;
        this.mouseTarget = null;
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
        const alreadyActive = this.activeBonus.find(b => b.texture === bonus.texture);
        if (alreadyActive) {
            console.log("Bonus already active");
            alreadyActive.duration += bonus.duration;
        } else {
            this.activeBonus.push(bonus);
            bonus.applyBonus(this);
        }
    }

    updateBonusTimer() {
        this.activeBonus.forEach((bonus) => bonus.duration -= 1 / LoopManager.REFRESH_RATE);
    }

    removeExpiredBonuses() {
        this.activeBonus.forEach(bonus => {
            if (bonus.isOver()) {
                bonus.clearEffect(this);
            }
        });
        this.activeBonus = this.activeBonus.filter(bonus => !bonus.isOver());
    }


    private makePlayerMove(vector: Vector, isClamped: boolean): void {
        this.hitbox.position.applyVector(vector, this.dimensions, isClamped);
        this.position = this.hitbox.getSpritePositionFromHitbox();
        this.ensurePositionIsNotNull();
    }
}