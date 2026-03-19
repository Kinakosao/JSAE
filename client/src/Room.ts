import type PlayerData from "../../server/src/domain/PlayerData.ts";
import Enemy from "../../server/src/domain/Enemy.ts";
import Projectile from "../../server/src/domain/Projectile.ts";
import {GameLoop} from "../../server/src/domain/GameLoop.ts";
import {
    BASE_ENEMY_DAMAGE,
    BASE_ENEMY_HEALTH,
    canvasDimensions,
    enemySizes,
    enemyTextures
} from "../../common/constant.ts";
import {type Coordinates, Coordinates2D, GameEntities, Vector} from "../../common/types.ts";
import type Entity from "../../server/src/domain/Entity.ts";

const MAX_PLAYERS = 2;

export default class Room {
    static ID = 1;
    id: number;
    code: string;
    gameEntities: GameEntities;
    maxPlayers: number;
    gameLoops: Map<string, GameLoop>;
    sendUpdate: (gameEntity: GameEntities, roomName: string) => void;

    constructor(player: PlayerData, sendUpdate: (gameEntity: GameEntities, roomName: string) => void) {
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

    getPlayerById(id: number): PlayerData | undefined {
        return this.gameEntities.getPlayerById(id);
    }

    reset() {
        this.gameEntities.reset();
        this.gameLoops.forEach(loop => loop.reset());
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

    private handleBullets() {
        const bullets: Projectile[] = this.gameEntities.getBullets();
        bullets.forEach((b) => {
            b.applyVector();
            if (b.position.x + b.dimensions.width >= canvasDimensions.width) {
                b.isDead = true;
            }
        });
    }

    private handlePlayers() {
        const players: PlayerData[] = this.gameEntities.getPlayers();
        players.forEach((p) => {
            if (p.hasMouseTarget()) {
                p.direction = this.getDirection(p.getCenter(), p.mouseTarget);
                p.moveToCursor();
            } else if (p.hasKeyboardDirection()) {
                p.move();
            }
            if (p.shoots) {
                this.gameEntities.addBullet(new Projectile({height: 3, width: 5}, p.getGunPosition(), p.baseDamage))
            }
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
        });
        return;
    }

    spawnEnemies() {
        const texture: string = enemyTextures[this.getRandomInt(enemyTextures.length)];
        let spawnLocation = new Coordinates2D(canvasDimensions.width + 50, this.getRandomInt(canvasDimensions.height - 200));

        if (texture === "tank" || texture === "bipede") {
            spawnLocation = new Coordinates2D(canvasDimensions.width + 50, this.getRandomInt(canvasDimensions.height - 160));
        }

        const enemies = this.gameEntities.getEnemies();
        enemies.push(new Enemy(enemySizes.get(texture)!, spawnLocation, BASE_ENEMY_HEALTH, BASE_ENEMY_DAMAGE, texture));
    }

    private getRandomInt(max: number) {
        return Math.floor(Math.random() * max);
    }

    private getDirection(position: Coordinates, target: Coordinates): Vector {
        const x = target.x - position.x;
        const y = target.y - position.y;
        return new Vector(x, y).normalize();
    }

    private resetPlayers() {
        this.gameEntities.resetPlayers();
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

    gameUpdate(): void {
        if (this.isEmpty()) {
            this.gameStop();
        }
        this.gameEntities.clearDeads();
        this.handlePlayers();
        this.handleBullets();
        this.handleEnnemies();
        this.sendUpdate(this.gameEntities, this.code);
    }

}