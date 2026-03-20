import type PlayerData from "./domain/PlayerData.ts";
import Enemy from "./domain/Enemy.ts";
import Projectile from "./domain/Projectile.ts";
import {GameLoop} from "./domain/GameLoop.ts";
import {canvasDimensions} from "../../common/constant.ts";
import {type Coordinates, Coordinates2D, ENEMY_TYPES, GameEntities, Vector} from "../../common/types.ts";
import type Entity from "./domain/Entity.ts";

const MAX_PLAYERS = 2;

export default class Room {
    static ID = 1;
    id: number;
    code: string;
    gameEntities: GameEntities;
    maxPlayers: number;
    gameLoops: Map<string, GameLoop>;
    sendUpdate: (gameEntity: GameEntities, roomName: string, isGameOver: boolean) => void;

    constructor(player: PlayerData, sendUpdate: (gameEntity: GameEntities, roomName: string, isGameOver: boolean) => void) {
        this.id = Room.ID++;
        this.code = Room.generateCode();
        this.maxPlayers = MAX_PLAYERS;
        this.gameEntities = new GameEntities();
        this.join(player);
        this.gameLoops = new Map();
        this.initGameLoops();
        this.gameStart();
        this.sendUpdate = sendUpdate;
    }

    // region Room management
    reset() {
        this.gameStop();
        this.gameEntities.reset();
        this.gameStart();
    }

    join(player: PlayerData) {
        if (this.gameEntities.getPlayerCount() >= this.maxPlayers) {
            return false;
        }
        this.gameEntities.addPlayer(player);
        return true;
    }

    leave(pID: number) {
        this.gameEntities.removePlayer(pID);
    }

    isEmpty() {
        return this.gameEntities.hasNoPlayer();
    }

    static generateCode() {
        return Math.random().toString(36).substring(2, 6).toUpperCase();
    }

    private resetPlayers() {
        this.gameEntities.resetPlayers();
    }

    // endregion

    // region Game loop
    gameStop() {
        this.gameLoops.forEach(loop => loop.disable());
    }

    gameStart() {
        this.gameLoops.forEach(loop => loop.enable());
    }

    gameReset() {
        this.gameLoops.forEach(loop => loop.reset());
        this.resetPlayers();
    }

    private initGameLoops() {
        this.gameLoops.set("main", new GameLoop(1000 / 30, this.gameUpdate.bind(this)));
        this.gameLoops.set("spawn", new GameLoop(2000, this.spawnEnemies.bind(this)));
    }

    gameUpdate(): void {
        if (this.allPlayerDead()) {
            this.gameStop();
            this.sendUpdate(this.gameEntities, this.code, true);
            return;
        }
        this.handlePlayers();
        this.handleBullets();
        this.handleEnnemies();
        this.gameEntities.clearDead();
        this.sendUpdate(this.gameEntities, this.code, false);
    }

    spawnEnemies() {
        const index: number = this.getRandomInt(ENEMY_TYPES.length);

        const enemies = this.gameEntities.getEnemies();
        enemies.push(new ENEMY_TYPES[index]());
    }

    // endregion

    // region Handlers
    private handleBullets() {
        const bullets: Projectile[] = this.gameEntities.getBullets();
        bullets.forEach((bullet) => {
            this.handleBulletNewState(bullet);
            this.handleBulletCollisions(bullet, bullets);
        });
    }

    private handleBulletNewState(bullet: Projectile) {
        bullet.applyVector();
        if (bullet.position.x + bullet.dimensions.width >= canvasDimensions.width ||
            bullet.position.x <= 0) {
            bullet.isDead = true;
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
        players.forEach((p) => {
            if (p.hasMouseTarget()) {
                p.direction = this.getDirection(p.getCenter(), p.mouseTarget);
                p.moveToCursor();
            } else if (p.hasKeyboardDirection()) {
                p.move();
            } else {
                p.inertia();
            }
            if (p.shoots) {
                if (p.cooldownIsOver()) {
                    this.gameEntities.addBullet(new Projectile(p.getGunPosition(), p.baseDamage, true));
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
            })
        });
    }

    private handleEnnemies() {
        const enemies = this.gameEntities.getEnemies();

        enemies.forEach((e: Enemy) => {
            // move left
            e.applyVector(new Vector(-3, 0));
            // check if is dead
            if (e.position.x <= 0) {
                e.setCoordinates({x: -1000, y: -1000});
                e.isDead = true;
            }
            this.checkCollisions(e);
            const bullet: Projectile | null = e.attemptShoot();
            if (bullet != null) {
                this.gameEntities.addBullet(bullet);
            }
        });
        return;
    }

    // endregion

    // region Helper functions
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
            if (enemy.position.getDistanceFrom(bullet.position) > farthestDistance) return;
            nearestEntities.push(bullet);
        });
        return nearestEntities;
    }

    private getFarthestPlayerFrom(enemy: Enemy) {
        let distance = 1000;
        const players: PlayerData[] = this.gameEntities.getPlayers();

        players.forEach((player: PlayerData) => {
            const center = player.getCenter();
            const newDistance = enemy.position.getDistanceFrom(Coordinates2D.fromCoordinates(center));
            if (newDistance > distance) {
                distance = newDistance;
            }
        });
        return distance;
    }

    allPlayerDead(): boolean {
        const players = this.gameEntities.getPlayers();
        const allPlayersDead: boolean = players.length > 0 && this.gameEntities.players.every(p => p.isDead); // vérification on regarde si il y a des joueur danss la partie et si il sont tous mort
        const allPlayerLeft: boolean = players.length === 0;
        return (allPlayerLeft || allPlayersDead);
    }

    // endregion

}