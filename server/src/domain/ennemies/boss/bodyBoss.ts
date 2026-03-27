import {
	canvasDimensions,
	floorHeight,
} from '../../../../../common/constant.ts';
import { Coordinates2D } from '../../../../../common/types.ts';
import { DefaultBehavior } from '../../ai/DefaultBehavior.ts';
import Enemy from '../../Enemy.ts';

export default class bodyBoss extends Enemy {
	static INFO = {
		dimensions: { width: 100, height: 115 },
		offset: { x: 20, y: 15 },
	};
	static HP = 50;
	static DAMAGE = 10;
	static TEXTURE = 'boss';
	static SHOOT_PROBABILITY = 0.01;

	constructor() {
		super(
			bodyBoss.INFO,
			new Coordinates2D(
				canvasDimensions.width - bodyBoss.INFO.dimensions.width - 50,
				(canvasDimensions.height - floorHeight) / 2
			),
			bodyBoss.HP,
			bodyBoss.DAMAGE,
			bodyBoss.TEXTURE,
			[new DefaultBehavior()]
		);
	}
}
