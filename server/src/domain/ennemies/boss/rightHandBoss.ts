import {
	canvasDimensions,
	floorHeight,
} from '../../../../../common/constant.ts';
import { Coordinates2D } from '../../../../../common/types.ts';
import { DefaultBehavior } from '../../ai/DefaultBehavior.ts';
import Enemy from '../../Enemy.ts';

export default class rightHandBoss extends Enemy {
	static INFO = {
		dimensions: { width: 90, height: 32 },
		offset: { x: 20, y: 15 },
	};
	static HP = 20;
	static DAMAGE = 3;
	static TEXTURE = 'bossHandRight';
	static SPAWN_HEIGHT = [50, canvasDimensions.height - floorHeight - 100];
	static SHOOT_PROBABILITY = 0.01;

	constructor() {
		super(
			rightHandBoss.INFO,
			new Coordinates2D(
				canvasDimensions.width - rightHandBoss.INFO.dimensions.width - 250,
				Enemy.getASpawnHeight(rightHandBoss.SPAWN_HEIGHT) + 200
			),
			rightHandBoss.HP,
			rightHandBoss.DAMAGE,
			rightHandBoss.TEXTURE,
			[new DefaultBehavior()]
		);
	}
}
