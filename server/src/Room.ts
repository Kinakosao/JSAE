import type Player from "./domain/Player.ts";
import Enemy from "./domain/Enemy.ts";
import Projectile from "./domain/Projectile.ts";
import {GameLoop} from "./domain/GameLoop.ts";
import {floorHeight, gameViewDimensions} from "../../common/constant.ts";
import {type Coordinates, Coordinates2D, type Dimensions, GameEntities, Vector} from "../../common/types.ts";
import type Entity from "./domain/Entity.ts";
import {ENEMY_TYPES} from "../../common/EnemyConstructor.ts";
import Boss from "./domain/ennemies/boss/Boss.ts";
import type {DifficultyLevel} from "./domain/Difficulty.ts";
import Difficulty from "./domain/Difficulty.ts";
import {JsonManager} from "./JsonManager.ts";
import GuidedProjectil from "./domain/GuidedProjectil.ts";

const MAX_PLAYERS_ALLOWED = 1000;
const BASE_SPAWN_COOLDOWN = 2000;
const REFRESH_RATE = 1000 / 30;
const BASE_DIFFICULTY = "NORMAL";

export default class Room {
    code: string;
    score: number;
    deltaTime: number;
    counter: number;
    isRunning: boolean;

    difficulty: Difficulty;
    actualInterval: number;
    spawnRateMultiplier: number;

    boss: Boss;
    hasBossSpawn: boolean;

    gameEntities: GameEntities;
    gameLoops: Map<string, GameLoop>;
    sendUpdate: (gameEntity: GameEntities, roomName: string, isGameOver: boolean, deltaTime: number) => void;

    jsonManager: JsonManager;


    constructor(player: Player, sendUpdate: (gameEntity: GameEntities, roomName: string, isGameOver: boolean, deltaTime: number) => void) {
        this.isRunning = false;
        this.code = Room.generateCode();

        this.score = 0;
        this.deltaTime = 0;
        this.counter = 0;

        this.gameEntities = new GameEntities();
        this.gameLoops = new Map();

        this.difficulty = new Difficulty(BASE_DIFFICULTY);
        this.actualInterval = BASE_SPAWN_COOLDOWN / this.difficulty.spawnRate;
        this.spawnRateMultiplier = this.difficulty.spawnRate;

        this.boss = new Boss();
        this.hasBossSpawn = false;

        this.join(player);
        this.initGameLoops();
        this.gameStart();
        this.sendUpdate = sendUpdate;

        this.jsonManager = new JsonManager("client/public/highscores.json");
    }

    static generateCode() {
        return Math.random().toString(36).substring(2, 6).toLowerCase();
    }

    // region Room management
    reset() {
        this.gameStop();
        this.gameEntities.reset();
        this.resetPlayers();
        this.score = 0;
        this.deltaTime = 0;
        this.hasBossSpawn = false;
        this.boss = new Boss();
        this.gameStart();
    }

    join(player: Player) {
        if (this.gameEntities.getPlayerCount() >= MAX_PLAYERS_ALLOWED) {
            return false;
        }
        this.gameEntities.addPlayer(player);
        return true;
    }

    leave(pID: number) {
        this.gameEntities.removePlayer(pID);
    }

    // region Game loop
    gameStop() {
        this.gameLoops.forEach(loop => loop.disable());
        this.isRunning = false;
    }

    // endregion

    gameStart() {
        this.gameLoops.forEach(loop => loop.enable());
        this.isRunning = true;
    }

    gameReset() {
        if (this.isRunning) return;
        this.gameLoops.forEach(loop => loop.reset());
        this.resetPlayers();
    }

    gameUpdate(): void {
        this.deltaTime += REFRESH_RATE / 1000;
        this.counter += REFRESH_RATE / 1000;
        if (this.deltaTime >= 60 && this.deltaTime < 61) {
            this.gameLoops.get('spawn')?.disable();
        }
        if (this.deltaTime >= 0 && !this.hasBossSpawn) {
            this.spawnBoss();
        }
        if (this.hasBossSpawn && this.gameEntities.enemies.length === 0) {
            this.gameLoops.get('spawn')?.enable();
        }
        if (this.areAllPlayersDead()) {
            this.gameStop();
            this.saveHighScore();
            this.sendUpdate(this.gameEntities, this.code, true, this.deltaTime);
            return;
        }
        this.handleCursor();
        this.handlePlayers();
        this.handleBullets();
        this.handleEnnemies();
        this.handleBonus();
        this.gameEntities.clearDead();
        this.addScore(1);
        this.boss.statusBossPart();
        this.sendUpdate(this.gameEntities, this.code, false, this.deltaTime);
    }

    spawnEnemies() {
        const index: number = this.getRandomInt(ENEMY_TYPES.length);
        const enemies = this.gameEntities.getEnemies();
        const enemy = new ENEMY_TYPES[index](this.difficulty?.hpMultiplicator);
        enemies.push(enemy);
    }

    spawnBoss() {
        this.gameLoops.get('spawn')?.disable();
        this.hasBossSpawn = true;
        this.gameEntities.resetEnemies();
        this.boss.getParts().forEach(part => {
            this.gameEntities.addEnemy(part);
        });
    }

    getPlayerById(id: number): Player | undefined {
        return this.gameEntities.getPlayerById(id);
    }

    areAllPlayersDead(): boolean {
        const players = this.gameEntities.getPlayers();
        // check if there is at least one living player left
        const allPlayersDead: boolean =
            players.length > 0 && this.gameEntities.players.every(p => p.isDead);
        const allPlayerLeft: boolean = players.length === 0;
        return allPlayerLeft || allPlayersDead;
    }

    setDifficulty(level: DifficultyLevel) {
        this.difficulty = new Difficulty(level);
        const spawnLoop = this.gameLoops.get('spawn');
        if (spawnLoop) {
            spawnLoop.interval = BASE_SPAWN_COOLDOWN / this.difficulty.spawnRate;
            spawnLoop.disable();
            spawnLoop.enable();
        }
    }

    // endregion

    addScore(points: number) {
        this.score += points * this.difficulty?.scoreMultiplicator!;
    }

    resetScore() {
        this.score = 0;
    }

    saveHighScore() {
        const pseudos = this.gameEntities
            .getPlayers()
            .map(p => p.username)
            .join('|');

        const newEntry = {
            pseudos: pseudos,
            score: this.score,
            date: new Date().toISOString().split('T')[0],
        };

        this.jsonManager.saveHighScore(newEntry);
    }

    private resetPlayers() {
        this.gameEntities.resetPlayers();
    }

    private initGameLoops() {
        this.gameLoops.set("main", new GameLoop(REFRESH_RATE, this.gameUpdate.bind(this)));
        this.gameLoops.set("spawn", new GameLoop(this.actualInterval, this.spawnEnemies.bind(this)));
        this.gameLoops.set("changeRate", new GameLoop(10000, this.changeSpawnRateLoop.bind(this)));
    }

    private changeSpawnRateLoop(): void {
        if (this.actualInterval >= (700 / this.spawnRateMultiplier) && this.actualInterval - 100 >= (700 / this.spawnRateMultiplier) && !this.hasBossSpawn) {
            this.actualInterval -= 100 / this.spawnRateMultiplier;
            this.gameLoops.get("spawn")?.setInterval(this.actualInterval);
        }

    }

    // region Handlers
    private handleBullets() {
        const bullets: Projectile[] = this.gameEntities.getBullets();
        bullets.forEach(bullet => {
            this.handleBulletNewState(bullet);
            this.handleBulletCollisions(bullet, bullets);
        });
    }

    private handleBulletNewState(bullet: Projectile) {
        if (bullet instanceof GuidedProjectil) {
            bullet.updateLifeTime(REFRESH_RATE);
            bullet.guide(this.gameEntities.getPlayers());
        }

        bullet.applyVector();
        if (this.isTouchingABorder(bullet.position, bullet.dimensions)) {
            bullet.destroy();
        }
    }

    private handleBulletCollisions(bullet: Projectile, bullets: Projectile[]) {
        if (bullet.isFriendly) {
            bullets.forEach((other: Projectile) => {
                if (!other.isFriendly && bullet.isColliding(other)) {
                    other.destroy();
                    bullet.destroy();
                }
            });
        }
    }

    private handlePlayers() {
        const players: Player[] = this.gameEntities.getPlayers();
        players.forEach(p => {
            if (p.hasMouseTarget())
                p.direction = this.getDirection(p.getHitboxCenter(), p.mouseTarget!);

            if (p.isMovingToTarget)
                p.moveToCursor();
            else if (p.hasKeyboardDirection())
                p.move();
            else
                p.inertia();

            if (p.shoots) {
                if (p.cooldownIsOver()) {
                    this.gameEntities.addBullet(
                        new Projectile(
                            p.getGunPosition(),
                            Vector.fromLook(p.look),
                            p.baseDamage,
                            true
                        )
                    );
                    p.resetCooldown();
                } else {
                    p.decreaseCooldown();
                }
            } else {
                p.disableCooldown();
            }
            this.gameEntities.getBullets().forEach((bullet: Projectile) => {
                if (!bullet.isFriendly && bullet.isColliding(p)) {
                    p.applyDamage(bullet.damage);
                    bullet.destroy();
                }
            });
            p.ensurePositionIsNotNull();
        });
    }

    private handleEnnemies() {
        const enemies = this.gameEntities.getEnemies();

        enemies.forEach((e: Enemy) => {
            // if an enemy is not visible anymore, destroy it
            if (e.position.x <= -e.dimensions.width * 2) {
                e.destroy();
                return;
            }

            e.applyBehavior(0, this.gameEntities.getPlayers());
            this.checkCollisions(e);

            const bullets = this.gameEntities.getBullets();
            e.projectiles.forEach((bullet: Projectile) => {
                bullets.push(bullet);
            });
            e.clearProjectiles();
        });
        return;
    }

    private handleBonus() {
        const bonusList = this.gameEntities.bonus;
        bonusList.forEach(b => {
            b.move(this.gameEntities.getPlayers(), 0);
            b.checkCollision(this.gameEntities.getPlayers());
            if (b.position.x <= 0) {
                b.destroy();
                return;
            }
        });
    }

    private handleCursor() {
        const players: Player[] = this.gameEntities.getPlayers();
        players.forEach((p) => {
            if (p.hasMouseTarget()) {
                this.gameEntities.setCursor(p.mouseTarget!)
            }
        });
    }
    // endregion

    // region Helper functions
    private isTouchingABorder(position: Coordinates, dimensions: Dimensions) {
        const tolerance = 10;
        return (
            position.x <= tolerance ||
            position.x >= gameViewDimensions.width - dimensions.width - tolerance ||
            position.y <= tolerance ||
            position.y >=
            gameViewDimensions.height - floorHeight - dimensions.height - tolerance
        );
    }

    private getRandomInt(max: number) {
        return Math.floor(Math.random() * max);
    }

    private getDirection(position: Coordinates, target: Coordinates): Vector {
        const x = target.x - position.x;
        const y = target.y - position.y;
        return new Vector(x, y).normalize();
    }

    private checkCollisions(enemy: Enemy) {
        const entities: Entity[] = this.retrieveNearestEntities(enemy);
        entities.forEach((entity: Entity) => {
            if (enemy.isColliding(entity)) {
                enemy.applyCollision(entity);
                if (enemy.isDead) {
                    this.addScore(250);
                    const bonus = enemy.spawnBonus();
                    if (bonus) {
                        this.gameEntities.addBonus(bonus);
                    }
                }
            }
        });
    }

    private retrieveNearestEntities(enemy: Enemy): Entity[] {
        let nearestEntities: Entity[] = [];

        const players: Player[] = this.gameEntities.getPlayers();
        const bullets: Projectile[] = this.gameEntities.getBullets();
        // always check the players
        players.forEach((player: Player) => {
            nearestEntities.push(player);
        });

        const farthestDistance = this.getFarthestPlayerFrom(enemy);

        bullets.forEach((bullet: Projectile) => {
            if (bullet.isDead) return;
            if (enemy.position.getDistanceFrom(bullet.position) > farthestDistance)
                return;
            nearestEntities.push(bullet);
        });
        return nearestEntities;
    }

    private getFarthestPlayerFrom(enemy: Enemy) {
        let distance = 1000;
        const players: Player[] = this.gameEntities.getPlayers();

        players.forEach((player: Player) => {
            const center = player.getHitboxCenter();
            const newDistance = enemy.position.getDistanceFrom(
                Coordinates2D.fromCoordinates(center)
            );
            if (newDistance > distance) {
                distance = newDistance;
            }
        });
        return distance;
    }
    // endregion
}
