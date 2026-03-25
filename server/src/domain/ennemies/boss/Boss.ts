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

	constructor() {
		this.body = new bodyBoss();
		this.leftHand = new leftHandBoss();
		this.rightHand = new rightHandBoss();

		const leftBehavior = new BossHandBehavior(this.leftHand.position);
		const rightBehavior = new BossHandBehavior(this.rightHand.position);

		leftBehavior.setOtherHand(this.rightHand);
		rightBehavior.setOtherHand(this.leftHand);

		this.leftHand.behaviorManager.setBehaviors([leftBehavior]);
		this.rightHand.behaviorManager.setBehaviors([rightBehavior]);
		this.body.behaviorManager.setBehaviors([
			new BossBodyBehavior([this.leftHand, this.rightHand]),
		]);
	}

	getParts(): Enemy[] {
		return [this.body, this.leftHand, this.rightHand];
	}
}
