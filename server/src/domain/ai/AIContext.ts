import type Entity from "../Entity.ts";
import type Player from "../Player.ts";

export interface AIContext {
    owner: Entity;
    players: Player[]; // Now an array
    deltaTime: number;
}