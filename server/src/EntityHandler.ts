import Projectile from "./domain/Projectile.ts";
import GuidedProjectile from "./domain/GuidedProjectile.ts";
import {LoopManager} from "./LoopManager.ts";
import type Player from "./domain/Player.ts";
import {type Coordinates, type Dimensions, GameEntities, Vector} from "../../common/types.ts";
import Enemy from "./domain/Enemy.ts";
import {floorHeight, gameViewDimensions} from "../../common/constant.ts";
import type Entity from "./domain/Entity.ts";
import type Difficulty from "./domain/Difficulty.ts";
import {ENEMY_TYPES} from "../../common/EnemyConstructor.ts";
import type Boss from "./domain/ennemies/boss/Boss.ts";

export class EntityHandler {

    static BASE_SCORE_INCREMENT: number = 250;
    enmiesKilled: number;

    private gameEntities: GameEntities;
    loopManager: LoopManager | undefined
    difficulty: Difficulty;

    constructor(gameEntities: GameEntities, difficulty: Difficulty) {
        this.gameEntities = gameEntities;
        this.difficulty = difficulty;
        this.enmiesKilled = 0;
    }

    updateEntities(score: number): number {
        score = this.handleEnnemies(score);
        this.handleBullets();
        this.handlePlayers();
        this.handleBonus();
        this.handleCursor();
        return score;
    }

    private handleBullets() {
        const bullets: Projectile[] = this.gameEntities.getBullets();
        bullets.forEach(bullet => {
            this.handleBulletNewState(bullet);
            this.handleBulletCollisions(bullet, bullets);
        });
    }

    private handleBulletNewState(bullet: Projectile) {
        if (bullet instanceof GuidedProjectile) {
            bullet.updateLifeTime(LoopManager.REFRESH_RATE);
            bullet.guide(this.gameEntities.getActivePlayers());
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
        const players: Player[] = this.gameEntities.getActivePlayers();
        players.forEach(p => {
            this.handlePlayerMove(p);
            this.handlePlayerShoot(p);
            this.handlePlayerCollision(p);
            this.handlePlayerBonuses(p);
            p.ensurePositionIsNotNull();
        });
    }

    private handlePlayerBonuses(player: Player) {
        player.updateBonusTimer();
        player.removeExpiredBonuses();
    }

    private handlePlayerMove(player: Player) {
        if (player.hasMouseTarget())
            player.direction = this.getDirection(player.getHitboxCenter(), player.mouseTarget!);

        if (player.isMovingToTarget)
            player.moveToCursor();
        else if (player.hasKeyboardDirection())
            player.move();
        else
            player.inertia();

    }

    private handlePlayerCollision(player: Player) {
        this.gameEntities.getBullets().forEach((bullet: Projectile) => {
            if (!bullet.isFriendly && bullet.isColliding(player)) {
                player.applyDamage(bullet.damage);
                bullet.destroy();
            }
        });
    }

    private handlePlayerShoot(player: Player) {
        if (player.shoots) {
            if (player.cooldownIsOver()) {
                this.gameEntities.addBullet(
                    new Projectile(
                        player.getGunPosition(),
                        Vector.fromLook(player.look),
                        player.baseDamage,
                        true
                    )
                );
                player.resetCooldown();
            } else {
                player.decreaseCooldown();
            }
        } else {
            player.disableCooldown();
        }
    }

    private handleEnnemies(score: number): number {
        const enemies = this.gameEntities.getEnemies();

        enemies.forEach((e: Enemy) => {
            // if an enemy is not visible anymore, destroy it
            if (e.position.x <= -e.dimensions.width * 2 || e.isDead) {
                e.destroy();
                return;
            }

            e.applyBehavior(LoopManager.REFRESH_RATE, this.gameEntities.getActivePlayers());
            score += this.checkCollisions(e);

            const bullets = this.gameEntities.getBullets();
            e.projectiles.forEach((bullet: Projectile) => {
                bullets.push(bullet);
            });
            e.clearProjectiles();
        });
        return score;
    }

    private handleBonus() {
        const bonusList = this.gameEntities.bonus;
        bonusList.forEach(b => {
            b.move(this.gameEntities.getActivePlayers(), 0);
            b.checkCollision(this.gameEntities.getActivePlayers());
            if (b.position.x <= 0) {
                b.destroy();
                return;
            }
        });
    }

    private handleCursor() {
        const players: Player[] = this.gameEntities.getActivePlayers();
        players.forEach((p) => {
            if (p.hasMouseTarget()) {
                this.gameEntities.setCursor(p.mouseTarget!)
            }
        });
    }

    spawnEnemies() {
        const index: number = this.getRandomInt(ENEMY_TYPES.length);
        const enemies = this.gameEntities.getEnemies();
        const enemy = new ENEMY_TYPES[index](this.difficulty?.hpMultiplicator);
        enemies.push(enemy);
    }

    spawnBoss(boss: Boss) {
        this.loopManager?.disableSpawnLoop();
        this.gameEntities.resetEnemies();
        boss.getParts().forEach(part => {
            this.gameEntities.addEnemy(part);
        });
    }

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

    private getDirection(position: Coordinates, target: Coordinates): Vector {
        const x = target.x - position.x;
        const y = target.y - position.y;
        return new Vector(x, y).normalize();
    }

    private checkCollisions(enemy: Enemy): number {
        const entities: Entity[] = this.getEnemyDamagingEntities();
        let score: number = 0;
        entities.forEach((entity: Entity) => {
            if (enemy.isColliding(entity)) {
                enemy.applyCollision(entity);
                if (enemy.isDead) {
                    this.enmiesKilled += 1;
                    score += EntityHandler.BASE_SCORE_INCREMENT * this.difficulty.scoreMultiplicator;
                    const bonus = enemy.spawnBonus();
                    if (bonus) {
                        this.gameEntities.addBonus(bonus);
                    }
                }
            }
        });
        return score;
    }

    private getEnemyDamagingEntities(): Entity[] {
        let harmfulEntities: Entity[] = [];

        const players: Player[] = this.gameEntities.getActivePlayers();
        const bullets: Projectile[] = this.gameEntities.getBullets();
        // always check the players
        players.forEach((player: Player) => {
            harmfulEntities.push(player);
        });

        bullets.forEach((bullet: Projectile) => {
            if (bullet.isDead || !bullet.isFriendly) return;
            harmfulEntities.push(bullet);
        });
        return harmfulEntities;
    }

    private getRandomInt(max: number) {
        return Math.floor(Math.random() * max);
    }

    // endregion
}