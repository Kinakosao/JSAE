import Enemy from '../../Enemy.ts';
import bodyBoss from './bodyBoss.ts';
import leftHandBoss from './leftHandBoss.ts';
import rightHandBoss from './rightHandBoss.ts';
import BossBodyBehavior from '../../ai/BossBodyBehavior.ts';
import BossHandBehavior from '../../ai/BossHandBehavior.ts';

export default class Boss {
	body: bodyBoss;
	rightHand: rightHandBoss;
	leftHand: leftHandBoss;
	leftBehavior: BossHandBehavior;
	rightBehavior: BossHandBehavior;
	constructor() {
		this.body = new bodyBoss();
		this.leftHand = new leftHandBoss();
		this.rightHand = new rightHandBoss();

		this.leftBehavior = new BossHandBehavior(this.leftHand.position);
		this.rightBehavior = new BossHandBehavior(this.rightHand.position);

		this.leftHand.behaviorManager.setBehaviors([this.leftBehavior]);
		this.rightHand.behaviorManager.setBehaviors([this.rightBehavior]);
		this.body.behaviorManager.setBehaviors([
			new BossBodyBehavior([this.leftHand, this.rightHand]),
		]);
	}

	getParts(): Enemy[] {
		return [this.body, this.leftHand, this.rightHand];
	}

	statusBossPart() {
		if (
			this.leftHand.isDead &&
			!this.rightBehavior.otherHandDead &&
			!this.rightHand.isDead
		) {
			this.rightBehavior.deadOtherEnd();
		}
		if (
			this.rightHand.isDead &&
			!this.leftBehavior.otherHandDead &&
			!this.leftHand.isDead
		) {
			this.leftBehavior.deadOtherEnd();
		}
	}
}
