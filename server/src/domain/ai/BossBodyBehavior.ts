import {AIBehavior} from './AIBehavior.ts';
import type {AIContext} from './AIContext.ts';
import {Vector} from '../../../../common/types.ts';
import Enemy from '../Enemy.ts';
import {floorHeight, gameViewDimensions} from '../../../../common/constant.ts';
import GuidedProjectile from '../GuidedProjectile.ts';

export default class BossBodyBehavior extends AIBehavior {
	phase2: boolean = false;
	verticalSpeed: number = 5;
	goingUp: boolean = true;
	salveTimer: number = 0;
	salveInterval: number = 150;
	bulletsPerSalve: number = 35;
	bulletTimer: number = 0;
	bulletInterval: number = 15;
	currentBulletCount: number = 0;
	hands: Enemy[];

	constructor(hands: Enemy[]) {
		super();
		this.hands = hands;
	}

	update(context: AIContext): void {
		const owner = context.owner as Enemy;
		if (!this.phase2) {
			if(this.hands[0].isDead && !this.hands[1].isDead){
				this.hands[1]
			}
			this.checkPhaseTransition(this.hands);
			return;
		}
		this.moveVertical(owner);
		this.handlesalve(owner);
	}

	private checkPhaseTransition(hands: Enemy[]): void {
		if (hands && hands.every(h => h.isDead)) {
			this.phase2 = true;
		}
	}

	private moveVertical(owner: Enemy): void {
		if (this.goingUp) {
			owner.applyVector(new Vector(0, -this.verticalSpeed));
			if (owner.position.y <= 50) {
				this.goingUp = false;
			}
		} else {
			owner.applyVector(new Vector(0, this.verticalSpeed));
			if (
				owner.position.y >=
				gameViewDimensions.height - floorHeight - owner.dimensions.height - 50
			) {
				this.goingUp = true;
			}
		}
	}

	private handlesalve(owner: Enemy): void {
		if (this.currentBulletCount > 0) {
			this.bulletTimer++;
			if (this.bulletTimer >= this.bulletInterval) {
				this.bulletTimer = 0;
				this.fireBullet(owner);
				this.currentBulletCount--;
			}
		} else {
			this.salveTimer++;
			if (this.salveTimer >= this.salveInterval) {
				this.salveTimer = 0;
				this.currentBulletCount = this.bulletsPerSalve;
			}
		}
	}

	private fireBullet(owner: Enemy): void {
		const bullet = new GuidedProjectile(
			owner.getHitboxCenter(),
			new Vector(-1, 0),
			2,
			false,
			12
		);
		owner.addProjectile(bullet);
	}
}
