import type {AIContext} from "./AIContext.ts";
import type Enemy from "../Enemy.ts";
import type PlayerData from "../PlayerData.ts";
import {Coordinates2D} from "../../../../common/types.ts";

export abstract class AIBehavior {
    abstract update(context: AIContext): void;

    /** * HELPER: Finds the closest player to the enemy.
     * Great for "Homing" or "Chase" logic.
     */
    protected getNearestPlayer(owner: Enemy, players: PlayerData[]): PlayerData | null {
        if (players.length === 0) return null;
        return players.reduce((prev, curr) => {
            const distPrev = Coordinates2D.distanceBetween(owner.position, prev.position);
            const distCurr = Coordinates2D.distanceBetween(owner.position, curr.position);
            return distCurr < distPrev ? curr : prev;
        });
    }

    /** * HELPER: Checks if the enemy is horizontally aligned with ANY player.
     * Perfect for your "Is over player?" check.
     */
    protected isOverAnyPlayer(owner: Enemy, players: PlayerData[], tolerance: number): boolean {
        const ownerX = owner.getHitboxCenter().x;
        return players.some(p => Math.abs(ownerX - p.position.x) <= tolerance && p.position.y >= owner.position.y);
    }
}