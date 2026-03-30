import {uiDimensions} from "../../common/constant.ts";
import {renderBackground} from "./backgroundManager.ts";
import {TextureMap} from "./TextureMap.ts";
import {type GameEntities} from "../../common/types.ts";
import {DEBUG} from "./main.ts";
import type Bonus from "../../server/src/domain/bonus/Bonus.ts";
import Player from "../../server/src/domain/Player.ts";
import Hitbox from "../../server/src/domain/Hitbox.ts";
import type Enemy from "../../server/src/domain/Enemy.ts";
import type Projectile from "../../server/src/domain/Projectile.ts";
import type {Cursor} from "../../server/src/domain/Cursor.ts";

type CanvasView = {
    el: HTMLCanvasElement;
    ctx: CanvasRenderingContext2D;
};

export class CanvasManager {

    private game?: CanvasView;
    private ui?: CanvasView;

    public refreshContexts(): void {
        this.game = this.createView("#game");
        this.ui = this.createView("#ui");
    }

    private createView(selector: string): CanvasView | undefined {
        const el = document.querySelector(selector) as HTMLCanvasElement;
        const ctx = el?.getContext("2d");
        return (el && ctx) ? {el, ctx} : undefined;
    }

    private get gameCtx() {
        return this.game!.ctx;
    }

    private get uiCtx() {
        return this.ui!.ctx;
    }

    private get uiCanvas() {
        return this.ui!.el;
    }

    public get gameCanvas(): HTMLCanvasElement {
        if (!this.game)
            throw new Error("Game canvas is not initialized");
        return this.game.el;
    }

    public get gameContext(): CanvasRenderingContext2D {
        return this.game!.ctx;
    }

    draw(gameEntities: GameEntities, score: number, kills: number, timeSec: number) {
        if (!this.game || !this.ui) return; // Guard clause

        renderBackground(this.gameCtx, this.gameCanvas);

        this.drawPlayers(gameEntities.getActivePlayers());
        this.drawEnnemies(gameEntities.getEnemies());
        this.drawBullets(gameEntities.getBullets());
        this.drawBonus(gameEntities.getBonus());
        this.drawUI(gameEntities, score, kills);
        this.drawTime(timeSec);

        if (DEBUG) {
            this.drawHitBox(gameEntities);
            this.drawCursor(gameEntities.getCursor());
        }
    }

    private drawPlayers(players: Player[]) {
        players.forEach((p: Player) => {
            const asset = TextureMap.get("player")!;
            const texture = asset.getTexture(p.look.direction) || asset.getDefault();
            if (texture) this.gameCtx.drawImage(texture.image, p.position.x, p.position.y);
        });
    }

    private drawEnnemies(enemies: Enemy[]) {
        enemies.forEach((e: Enemy) => {
            const asset = TextureMap.get(e.assetName);
            if (!asset) return;
            const texture = asset.getTexture(e.texture) || asset.getDefault();
            if (texture) this.gameCtx.drawImage(texture.image, e.position.x, e.position.y);
        });
    }

    private drawBullets(bullets: Projectile[]) {
        const asset = TextureMap.get("bullet")!;
        bullets.forEach((b: Projectile) => {
            this.gameCtx.drawImage(asset.getDefault().image, b.position.x, b.position.y);
        });
    }

    private drawBonus(bonusList: Bonus[]) {
        bonusList.forEach((bonus: Bonus) => {
            const texture = TextureMap.get(bonus.asset)?.getTexture(bonus.texture)?.image!;
            console.log(bonus.asset, bonus.texture, texture);
            this.gameCtx.drawImage(texture, bonus.position.x, bonus.position.y, bonus.dimensions.width, bonus.dimensions.height,);
        });
    }

    private drawHitBox(gameEntities: GameEntities) {
        // Shared generic renderer logic
        const render = (hitbox: any, color: string) => {
            this.gameCtx.fillStyle = color;
            this.gameCtx.fillRect(hitbox.position.x, hitbox.position.y, hitbox.dimensions.width, hitbox.dimensions.height);
        };

        gameEntities.getActivePlayers().forEach(p => {
            const hb = Hitbox.fromObject(p.hitbox);
            this.gameCtx.fillStyle = "rgba(0, 255, 0, 0.5)";
            const rect = hb.toRect();
            this.gameCtx.fillRect(rect.x, rect.y, rect.w, rect.h);
            this.drawHitboxCenter(hb);
        });

        gameEntities.getEnemies().forEach(e => render(e.hitbox, "rgba(255, 0, 0, 0.5)"));
        gameEntities.getBullets().forEach(b => render(b.hitbox, "rgba(0, 0, 255, 0.5)"));
    }

    private drawHitboxCenter(hitbox: Hitbox): void {
        const center = hitbox.getCenter();
        this.gameCtx.fillStyle = "rgba(255, 0, 0, 0.8)";
        this.gameCtx.fillRect(center.x - 5, center.y - 5, 10, 10);
    }

    private drawUI(gameEntities: GameEntities, score: number, kills: number) {
        this.uiCtx.clearRect(0, 0, this.uiCanvas.width, this.uiCanvas.height);
        this.drawPlayerUI(gameEntities);
        this.drawScore(score);
        this.drawKill(kills);
    }

    private drawPlayerUI(gameEntities: GameEntities) {
        this.uiCtx.fillStyle = "white";
        this.uiCtx.font = "24px 'starJedi'";
        const full = TextureMap.get("life_full")!.getDefault().image;
        const empty = TextureMap.get("life_empty")!.getDefault().image;

        gameEntities.getActivePlayers().forEach((p, index) => {
            const centeringOffset = 100;
            const offset = 250;
            const margin = 20;
            const health_size = 65;
            const text_height = 30;

            this.drawNamesUI(p, centeringOffset, offset, margin, index);
            this.drawHealthUI(p, full, empty, health_size, text_height, offset, index, margin);
            this.drawBonusUI(p, offset, margin, health_size, text_height, index);
        });
    }

    private drawHealthUI(p: Player, full: HTMLImageElement, empty: HTMLImageElement, health_size: number, text_height: number, offset: number, index: number, margin_top: number) {
        for (let i = 0; i < Player.BASE_HEALTH; i++) {
            const img = i < p.health ? full : empty;
            const x = offset * (index + 1) - (Player.BASE_HEALTH - i) * health_size;
            this.uiCtx.drawImage(img, x, margin_top + text_height);
        }
    }

    private drawNamesUI(player: Player, centeringOffset: number, offset: number, margin_top: number, index: number) {
        this.uiCtx.fillText(`${player.username}`, centeringOffset + index * offset, margin_top);
    }

    private drawBonusUI(p: Player, offset: number, margin: number, health_size: number, text_height: number, playerIndex: number) {
        p.activeBonus.forEach((bonus: Bonus, index: number) => {
            const texture = TextureMap.get(bonus.asset)?.getTexture(bonus.texture)?.image!;
            const x = index * bonus.dimensions.width + margin + offset * playerIndex;
            const y = margin + text_height + health_size;
            this.uiCtx.drawImage(texture, x, y, bonus.dimensions.width, bonus.dimensions.height,);
        })
    }

    private drawScore(score: number) {
        this.uiCtx.fillStyle = "white";
        this.uiCtx.font = "24px 'starJedi'";
        this.uiCtx.fillText(`Score : ${Math.floor(score)}`, 100, uiDimensions.height - 120);
    }

    private drawTime(timeSec: number) {
        this.uiCtx.fillStyle = "white";
        this.uiCtx.font = "24px 'starJedi'";
        this.uiCtx.fillText(`Time : ${timeSec}`, 600, uiDimensions.height - 120);
    }

    private drawKill(kills: number) {
        this.uiCtx.fillStyle = "white";
        this.uiCtx.font = "24px 'starJedi'";
        this.uiCtx.fillText(`kills : ${kills}`, 1000, uiDimensions.height - 120);
    }

    private drawCursor(cursor: Cursor) {
        this.gameCtx.fillStyle = "green";
        this.gameCtx.fillRect(cursor.position.x, cursor.position.y, 10, 10);
    }
}