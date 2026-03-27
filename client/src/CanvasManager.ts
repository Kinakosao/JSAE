import {uiDimensions} from "../../common/constant.ts";
import {renderBackground} from "./background.ts";
import {TextureMap} from "./TextureMap.ts";
import {Coordinates2D, type GameEntities} from "../../common/types.ts";
import {DEBUG} from "./main.ts";
import type Bonus from "../../server/src/domain/bonus/Bonus.ts";
import PlayerData from "../../server/src/domain/PlayerData.ts";
import Hitbox from "../../server/src/domain/Hitbox.ts";
import type { RectInterface } from "../../server/src/domain/Hitbox.ts";
import type Enemy from "../../server/src/domain/Enemy.ts";
import type Projectile from "../../server/src/domain/Projectile.ts";
import type {Cursor} from "../../server/src/domain/Cursor.ts";

export class CanvasManager {

    context: CanvasRenderingContext2D;
    canvas: HTMLCanvasElement;
    contextUI: CanvasRenderingContext2D;
    ui: HTMLCanvasElement;

    constructor(context: CanvasRenderingContext2D, canvas: HTMLCanvasElement, contextUI: CanvasRenderingContext2D, ui: HTMLCanvasElement) {
        this.context = context;
        this.canvas = canvas;
        this.contextUI = contextUI;
        this.ui = ui;
    }

    draw(gameEntities: GameEntities, score: number) {
        renderBackground(this.context, this.canvas);
        this.drawPlayers(gameEntities.getPlayers());
        this.drawEnnemies(gameEntities.getEnemies());
        this.drawBullets(gameEntities.getBullets());
        this.drawUI(gameEntities, score);
        this.drawBonus(gameEntities.getBonus());
        if (DEBUG) {
            this.drawHitBox(gameEntities)
            this.drawCursor(gameEntities.getCursor());
        }
    }

    private drawBonus(bonusList: Bonus[]) {
        this.context.fillStyle = "rgba(255, 255, 0, 0.5)";
        bonusList.forEach(b => {
            this.context.fillRect(b.position.x, b.position.y, b.dimensions.width, b.dimensions.height);
        });
    }

    private drawRealHitbox(p: PlayerData): Hitbox {
        const hitbox: Hitbox = Hitbox.fromObject(p.hitbox);
        const rect: RectInterface = hitbox.toRect();
        this.context.fillRect(rect.x, rect.y, rect.w, rect.h);
        return hitbox;
    }

    private drawHitboxCenter(hitbox: Hitbox): void {
        const center: Coordinates2D = hitbox.getCenter();
        const dotSize = {width: 10, height: 10};
        const x: number = center.x - dotSize.width / 2;
        const y: number = center.y - dotSize.height / 2;
        this.context.fillStyle = "rgba(255, 0, 0, 0.5)";
        this.context.fillRect(x, y, dotSize.width, dotSize.height);
    }

    private drawImageSize(p: PlayerData): void {
        this.context.fillStyle = "rgba(255, 255, 255, 0.3)";
        this.context.fillRect(p.position.x, p.position.y, 100, 100);
    }

    private drawPlayerHitbox(players: PlayerData[]) {
        this.context.fillStyle = "rgba(0, 255, 0, 0.5)";
        players.forEach((player: PlayerData) => {
            if (!player) return;
            const hitbox: Hitbox = this.drawRealHitbox(player);
            this.drawHitboxCenter(hitbox);
            this.drawImageSize(player);
        })
    }

    private drawEnemyHitbox(enemies: Enemy[]) {
        this.context.fillStyle = "rgba(255, 0, 0, 0.5)";
        enemies.forEach((enemy: Enemy) => {
            const hitbox: Hitbox = enemy.hitbox;
            this.context.fillRect(hitbox.position.x, hitbox.position.y, hitbox.dimensions.width, hitbox.dimensions.height);
        })
    }

    private drawBulletHitbox(bullets: Projectile[]) {
        this.context.fillStyle = "rgba(0, 0, 255, 0.5)";
        bullets.forEach((bullet: Projectile) => {
            const hitbox: Hitbox = bullet.hitbox;
            this.context.fillRect(hitbox.position.x, hitbox.position.y, hitbox.dimensions.width, hitbox.dimensions.height);
        })
    }

    private drawHitBox(gameEntities: GameEntities) {
        this.drawPlayerHitbox(gameEntities.getPlayersAlive());
        this.drawEnemyHitbox(gameEntities.getEnemies())
        this.drawBulletHitbox(gameEntities.getBullets());
    }

    private drawPlayers(players: PlayerData[]) {
        players.forEach((p: PlayerData) => {
            const asset = TextureMap.get("player")!;

            const texture = asset.getTexture(p.look.direction) || asset.getDefault();

            if (texture) {
                this.context.drawImage(texture.image, p.position.x, p.position.y);
            } else {
                console.error(`No texture found for player direction: ${p.look.direction}`);
            }
        });
    }

    private drawEnnemies(enemies: Enemy[]) {
        enemies.forEach((e: Enemy) => {
            const asset = TextureMap.get(e.assetName);

            if (!asset) {
                console.error(`Missing Asset: "${e.assetName}"`);
                return;
            }

            const texture = asset.getTexture(e.texture) || asset.getDefault();

            if (texture) {
                this.context.drawImage(texture.image, e.position.x, e.position.y);
            } else {
                console.error(`Asset "${e.assetName}" has no textures at all.`);
            }
        });
    }

    private drawBullets(bullets: Projectile[]) {
        bullets.forEach((b: Projectile) => {
            const asset = TextureMap.get("bullet")!;
            this.context.drawImage(asset.getDefault().image, b.position.x, b.position.y);
        });
    }

    drawRoomCode(roomCode: string) {
        const code = document.querySelector("#code")!;
        code.innerHTML = `<p>Salle : ${roomCode}</p>`
    }

    private drawCursor(cursor: Cursor) {
        const x = cursor.position.x;
        const y = cursor.position.y;
        this.context.fillStyle = "green";
        this.context.fillRect(x, y, 10, 10);
    }

    private drawUI(gameEntities: GameEntities, score: number) {
        this.contextUI.clearRect(0, 0, this.ui.width, this.ui.height);

        this.drawPlayerUI(gameEntities);
        this.drawScore(score);
    }

    private drawPlayerUI(gameEntities: GameEntities) {
        this.contextUI.fillStyle = "white";
        this.contextUI.font = "24px 'starJedi'";
        const lifeFullImage = TextureMap.get("life_full")!.getDefault().image;
        const lifeEmptyImage = TextureMap.get("life_empty")!.getDefault().image;
        gameEntities.getPlayers().forEach((p: PlayerData, index: number) => {
            this.contextUI.fillText(`${p.username}`, 100 + index * 250, 20);
            for (let i = 0; i < PlayerData.BASE_HEALTH; i++) {
                if (i < p.health) {
                    this.contextUI.drawImage(lifeFullImage, 250 * (index + 1) - (PlayerData.BASE_HEALTH - i) * 65, 30);
                } else {
                    this.contextUI.drawImage(lifeEmptyImage, 250 * (index + 1) - (PlayerData.BASE_HEALTH - i) * 65, 30);
                }
            }
        });

    }

    private drawScore(score: number) {
        this.contextUI.fillStyle = "white";
        this.contextUI.font = "24px 'starJedi'";
        this.contextUI.fillText(`Score : ${score}`, 100, uiDimensions.height - 100);
    }
}