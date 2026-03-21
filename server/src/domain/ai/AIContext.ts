import type Enemy from "../Enemy.ts";
import type PlayerData from "../PlayerData.ts";

export interface AIContext {
    owner: Enemy;
    players: PlayerData[]; // Now an array
    deltaTime: number;
}