import {floorHeight, gameViewDimensions} from "../../../../../common/constant.ts";
import {Coordinates2D} from "../../../../../common/types.ts";
import {DefaultBehavior} from "../../ai/DefaultBehavior.ts";
import Enemy from "../../Enemy.ts";

export default class leftHandBoss extends Enemy {
    static INFO = {dimensions: {width: 90, height: 60}, offset: {x: 90, y: 20}};
    static HP = 200;
    static DAMAGE = 3;
    static ASSET = "boss_left_hand";
    static DEFAULT_TEXTURE = "idle";
    static SPAWN_HEIGHT = [50, gameViewDimensions.height - floorHeight - 100];
    static SHOOT_PROBABILITY = 0.01;

    constructor() {
        super(
            leftHandBoss.INFO,
            new Coordinates2D(
                gameViewDimensions.width - leftHandBoss.INFO.dimensions.width - 250,
                Enemy.getASpawnHeight(leftHandBoss.SPAWN_HEIGHT)
            ),
            leftHandBoss.HP,
            leftHandBoss.DAMAGE,
            leftHandBoss.ASSET,
            leftHandBoss.DEFAULT_TEXTURE,
            [new DefaultBehavior()]
        );
        this.relocateHitbox();
    }
}
