import type {AIBehavior} from "./AIBehavior.ts";
import type PlayerData from "../PlayerData.ts";
import type Enemy from "../Enemy.ts";
import {RNG} from "../../../../common/types.ts";

export class BehaviorManager {
    static DEFAULT_COOLDOWN = 90;

    behaviors: AIBehavior[] = [];
    activeBehavior: AIBehavior;
    coolDown: number;

    constructor(behaviors: AIBehavior[]) {
        this.behaviors = behaviors;
        this.activeBehavior = this.behaviors[0];
        this.coolDown = BehaviorManager.DEFAULT_COOLDOWN;
    }

    update(owner: Enemy, deltaTime: number, players: PlayerData[]): void {
        if (this.coolDownIsOver()){
            this.coolDown = BehaviorManager.DEFAULT_COOLDOWN;
            const index = RNG.randomInt(0, this.behaviors.length);
            this.activeBehavior = this.behaviors[index];
        }
        this.activeBehavior.update({owner, deltaTime, players});
    }

    coolDownIsOver(): boolean {
        return this.coolDown <= 0;
    }
}