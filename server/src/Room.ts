import type PlayerData from "./domain/PlayerData.ts";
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
import fs from 'fs';

const MAX_PLAYERS_ALLOWED = 1000;
const BASE_SPAWN_COOLDOWN = 2000;
const REFRESH_RATE = 1000 / 30;

export default class Room {
    code: string;
    gameEntities: GameEntities;
    score: number;
    gameLoops: Map<string, GameLoop>;
    sendUpdate: (gameEntity: GameEntities, roomName: string, isGameOver: boolean, deltaTime: number) => void;
    hasBossSpawn: boolean;
    difficulty: Difficulty | undefined;
    deltaTime: number;
    counter: number;
    actualInterval: number;
    multSpawnRate: number;
    boss: Boss;
    isRunning: boolean;

    constructor(player: PlayerData, sendUpdate: (gameEntity: GameEntities, roomName: string, isGameOver: boolean, deltaTime: number) => void) {
        this.isRunning = false;
        this.code = Room.generateCode();
        this.gameEntities = new GameEntities();
        this.join(player);
        this.gameLoops = new Map();
        this.initGameLoops();
        this.setDifficulty("HARDCORE");
        this.gameStart();
        this.sendUpdate = sendUpdate;
        this.hasBossSpawn = false;
        this.score = 0;
        this.deltaTime = 0;
        this.counter = 0;
        this.actualInterval = BASE_SPAWN_COOLDOWN / this.difficulty?.spawnRate!;
        this.multSpawnRate = this.difficulty?.spawnRate!;
        this.boss = new Boss();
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

    join(player: PlayerData) {
        if (this.gameEntities.getPlayerCount() >= MAX_PLAYERS_ALLOWED) {
            return false;
        }
        this.gameEntities.addPlayer(player);
        return true;
    }

    leave(pID: number) {
        this.gameEntities.removePlayer(pID);
    }

    static generateCode() {
        return Math.random().toString(36).substring(2, 6).toLowerCase();
    }

    private resetPlayers() {
        this.gameEntities.resetPlayers();
    }

    // endregion

    // region Game loop
    gameStop() {
        this.gameLoops.forEach(loop => loop.disable());
        this.isRunning = false;
    }

    gameStart() {
        this.gameLoops.forEach(loop => loop.enable());
        this.isRunning = true;
    }

    gameReset() {
        if (this.isRunning) return;
        this.gameLoops.forEach(loop => loop.reset());
        this.resetPlayers();
    }

    private initGameLoops() {
        this.gameLoops.set("main", new GameLoop(REFRESH_RATE, this.gameUpdate.bind(this)));
        this.gameLoops.set("spawn", new GameLoop(this.actualInterval, this.spawnEnemies.bind(this)));
        this.gameLoops.set("changeRate", new GameLoop(10000, this.changeSpawnRateLoop.bind(this)));
    }

    private changeSpawnRateLoop(): void {
        if (this.actualInterval >= (700 / this.multSpawnRate) && this.actualInterval - 100 >= (700 / this.multSpawnRate) && !this.hasBossSpawn) {
            this.actualInterval -= 100 / this.multSpawnRate;
            this.gameLoops.get("spawn")?.setInterval(this.actualInterval);
        }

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
            this.saveJSON();
            this.clearJSON();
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
            console.log(part);
            this.gameEntities.addEnemy(part);
        });
    }

    // endregion

    // region Handlers
    private handleBullets() {
        const bullets: Projectile[] = this.gameEntities.getBullets();
        bullets.forEach(bullet => {
            this.handleBulletNewState(bullet);
            this.handleBulletCollisions(bullet, bullets);
        });
    }

    private handleBulletNewState(bullet: Projectile) {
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
        const players: PlayerData[] = this.gameEntities.getPlayers();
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
        const players: PlayerData[] = this.gameEntities.getPlayers();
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

    getPlayerById(id: number): PlayerData | undefined {
        return this.gameEntities.getPlayerById(id);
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

        const players: PlayerData[] = this.gameEntities.getPlayers();
        const bullets: Projectile[] = this.gameEntities.getBullets();
        // always check the players
        players.forEach((player: PlayerData) => {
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
        const players: PlayerData[] = this.gameEntities.getPlayers();

        players.forEach((player: PlayerData) => {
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
            console.log(BASE_SPAWN_COOLDOWN / this.difficulty.spawnRate);
            spawnLoop.disable();
            spawnLoop.enable();
        }
    }

    addScore(points: number) {
        this.score += points * this.difficulty?.scoreMultiplicator!;
    }

    resetScore() {
        this.score = 0;
    }

    saveJSON() {
        const filePath = './client/public/highscores.json';

        const players = this.gameEntities
            .getPlayers()
            .map(p => p.username)
            .join('|');

        const newEntry = {
            score: this.score,
            players: players,
            date: new Date().toISOString().split('T')[0],
        };

        try {
            let data: any[] = [];

            if (fs.existsSync(filePath)) {
                const fileContent = fs.readFileSync(filePath, 'utf-8');
                data = fileContent ? JSON.parse(fileContent) : [];
            }

            data.push(newEntry);

            fs.writeFileSync(filePath, JSON.stringify(data, null, 2));

            console.log('Score ajouté au JSON !');
        } catch (err) {
            console.error('Erreur écriture JSON:', err);
        }
    }

    clearJSON() {
        const filePath = './client/public/highscores.json';

        try {
            if (!fs.existsSync(filePath)) return;

            const fileContent = fs.readFileSync(filePath, 'utf-8');
            let data: any[] = fileContent ? JSON.parse(fileContent) : [];

            data.sort((a, b) => b.score - a.score);

            const top10 = data.slice(0, 10);

            fs.writeFileSync(filePath, JSON.stringify(top10, null, 2));

            console.log('JSON nettoyé (top 10 gardé)');
        } catch (err) {
            console.error('Erreur traitement JSON:', err);
        }
    }

    // endregion
}
