import {
	canvasDimensions,
	ENEMY_SPAWN_X,
	floorHeight,
} from '../../../../../common/constant.ts';
import { Coordinates2D } from '../../../../../common/types.ts';
import { DefaultBehavior } from '../../ai/DefaultBehavior.ts';
import Enemy from '../../Enemy.ts';

export default class leftHandBoss extends Enemy {
	static INFO = {
		dimensions: { width: 90, height: 32 },
		offset: { x: 20, y: 15 },
	};
	static HP = 20;
	static DAMAGE = 3;
	static TEXTURE = 'bossHandLeft';
	static SPAWN_HEIGHT = [50, canvasDimensions.height - floorHeight - 100];
	static SHOOT_PROBABILITY = 0.01;

	constructor() {
		super(
			leftHandBoss.INFO,
			new Coordinates2D(
				canvasDimensions.width - leftHandBoss.INFO.dimensions.width - 250,
				Enemy.getASpawnHeight(leftHandBoss.SPAWN_HEIGHT) - 10
			),
			leftHandBoss.HP,
			leftHandBoss.DAMAGE,
			leftHandBoss.TEXTURE,
			[new DefaultBehavior()]
		);
	}
}
