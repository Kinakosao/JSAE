import {floorHeight, gameViewDimensions} from "../../../../../common/constant.ts";
import {Coordinates2D} from "../../../../../common/types.ts";
import {DefaultBehavior} from "../../ai/DefaultBehavior.ts";
import Enemy from "../../Enemy.ts";

export default class bodyBoss extends Enemy{
    static INFO = {dimensions: {width: 120, height: 260}, offset: {x: 30, y: 30}};
    static HP = 150;
    static DAMAGE = 10;
    static ASSET = "boss";
    static DEFAULT_TEXTURE = "body";

	constructor() {
		super(
			bodyBoss.INFO,
			new Coordinates2D(
				gameViewDimensions.width - bodyBoss.INFO.dimensions.width - 150,
				((gameViewDimensions.height - floorHeight) / 2)-bodyBoss.INFO.dimensions.height/2
			),
			bodyBoss.HP,
			bodyBoss.DAMAGE,
			bodyBoss.ASSET,
			bodyBoss.DEFAULT_TEXTURE,
			[new DefaultBehavior()]
		);
		this.relocateHitbox();
	}
}
