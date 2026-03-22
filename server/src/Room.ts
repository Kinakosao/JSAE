import type PlayerData from "./domain/PlayerData.ts";
import Enemy from "./domain/Enemy.ts";
import Projectile from "./domain/Projectile.ts";
import {GameLoop} from "./domain/GameLoop.ts";
import {canvasDimensions, floorHeight} from "../../common/constant.ts";
import {type Coordinates, Coordinates2D, type Dimensions, GameEntities, Vector} from "../../common/types.ts";
import type Entity from "./domain/Entity.ts";
import {ENEMY_TYPES} from "../../common/EnemyConstructor.ts";
import fs, { ReadStream } from 'fs';


const MAX_PLAYERS = 2;

export default class Room {
    static ID = 1;
    id: number;
    code: string;
    gameEntities: GameEntities;
    maxPlayers: number;
    score: number;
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
        this.score = 0;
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
        if (this.areAllPlayersDead()) {
            this.gameStop();
            this.saveCSV();
            this.clearCSV();
            this.sendUpdate(this.gameEntities, this.code, true);
            return;
        }
        this.handlePlayers();
        this.handleBullets();
        this.handleEnnemies();
        this.gameEntities.clearDead();
        this.addScore(1);
        this.sendUpdate(this.gameEntities, this.code, false);
    }

    spawnEnemies() {
        const index: number = this.getRandomInt(ENEMY_TYPES.length);
        const enemies = this.gameEntities.getEnemies();
        const enemy = new ENEMY_TYPES[index]();
        enemies.push(enemy);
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
                    this.gameEntities.addBullet(new Projectile(p.getGunPosition(), Vector.fromLook(p.look), p.baseDamage, true));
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
            // check if is dead
            if (e.position.x <= 0) {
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

    // endregion

    // region Helper functions
    private isTouchingABorder(position: Coordinates, dimensions: Dimensions) {
        const tolerance = 10;
        return position.x <= tolerance ||
            position.x >= canvasDimensions.width - dimensions.width - tolerance ||
            position.y <= tolerance ||
            position.y >= canvasDimensions.height - floorHeight - dimensions.height - tolerance;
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

    areAllPlayersDead(): boolean {
        const players = this.gameEntities.getPlayers();
        // check if there is at least one living player left
        const allPlayersDead: boolean = players.length > 0 && this.gameEntities.players.every(p => p.isDead);
        const allPlayerLeft: boolean = players.length === 0;
        return (allPlayerLeft || allPlayersDead);
    }
    addScore(points: number) {
        this.score += points;
    }



saveCSV() {
    const filePath = "./client/public/highscores.csv";

    const players = this.gameEntities
        .getPlayers()
        .map(p => p.pseudo) 
        .join("|");

    const date = new Date().toISOString().split("T")[0];

    const line = `${this.score},${players},${date}\n`;

    try {
        if (!fs.existsSync(filePath)) {
            const header = "score,players,date\n";
            fs.writeFileSync(filePath, header);
        }

        fs.appendFileSync(filePath, line);

        console.log("Ligne ajoutée au CSV !");
    } catch (err) {
        console.error("Erreur écriture CSV:", err);
    }
}
clearCSV() {
    const filePath = "./client/public/highscores.csv";

    try {
        if (!fs.existsSync(filePath)) return;

        const data = fs.readFileSync(filePath, "utf-8");

        const lines = data.split("\n").filter(line => line.trim() !== "");

        if (lines.length <= 1) return; 

        const header = lines[0];
        const rows = lines.slice(1);

        const parsed = rows.map(line => {
            const [score, players, date] = line.split(",");
            return {
                score: parseInt(score, 10),
                players,
                date
            };
        });

        parsed.sort((a, b) => b.score - a.score);

        const top10 = parsed.slice(0, 10);

        const newContent = [
            header,
            ...top10.map(r => `${r.score},${r.players},${r.date}`)
        ].join("\n");

        fs.writeFileSync(filePath, newContent);

        console.log("CSV nettoyé (top 10 gardé)");
    } catch (err) {
        console.error("Erreur traitement CSV:", err);
    }
}
    // endregion

}