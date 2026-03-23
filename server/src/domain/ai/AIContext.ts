import type Entity from "../Entity.ts";
import type PlayerData from "../PlayerData.ts";

export interface AIContext {
    owner: Entity;
    players: PlayerData[]; // Now an array
    deltaTime: number;
}