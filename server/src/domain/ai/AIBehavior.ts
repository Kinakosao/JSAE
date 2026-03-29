import type {AIContext} from "./AIContext.ts";
import type Enemy from "../Enemy.ts";
import type Player from "../Player.ts";
export abstract class AIBehavior {
    abstract update(context: AIContext): void;


    /** * HELPER: Checks if the enemy is horizontally aligned with ANY player.
     * Perfect for your "Is over player?" check.
     */
    protected isOverAnyPlayer(owner: Enemy, players: Player[], tolerance: number): boolean {
        const ownerX = owner.getHitboxCenter().x;
        return players.some(p => Math.abs(ownerX - p.position.x) <= tolerance && p.position.y >= owner.position.y);
    }
}