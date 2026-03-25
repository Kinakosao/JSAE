import type { AIBehavior } from './AIBehavior.ts';
import type PlayerData from '../PlayerData.ts';
import type Enemy from '../Enemy.ts';
import { RNG } from '../../../../common/types.ts';

export class BehaviorManager {
	static DEFAULT_COOLDOWN = 90;

	behaviors: AIBehavior[] = [];
	activeBehavior: AIBehavior | null = null;
	coolDown: number;

	constructor(behaviors: AIBehavior[]) {
		this.setBehaviors(behaviors);
		this.coolDown = BehaviorManager.DEFAULT_COOLDOWN;
	}

	setBehaviors(behaviors: AIBehavior[]) {
		this.behaviors = behaviors;
		this.activeBehavior = this.behaviors.length > 0 ? this.behaviors[0] : null;
	}

	update(owner: Enemy, deltaTime: number, players: PlayerData[]): void {
		if (!this.activeBehavior) return;

		if (this.behaviors.length > 1) {
			this.coolDown--;
			if (this.coolDownIsOver()) {
				this.coolDown = BehaviorManager.DEFAULT_COOLDOWN;
				const index = RNG.randomInt(0, this.behaviors.length - 1);
				this.activeBehavior = this.behaviors[index];
			}
		}

		this.activeBehavior.update({ owner, deltaTime, players });
	}

	coolDownIsOver(): boolean {
		return this.coolDown <= 0;
	}
}
