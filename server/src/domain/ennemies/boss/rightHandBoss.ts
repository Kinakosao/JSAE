import { canvasDimensions, ENEMY_SPAWN_X, floorHeight } from "../../../../../common/constant.ts";
import { Coordinates2D } from "../../../../../common/types.ts";
import { DefaultBehavior } from "../../ai/DefaultBehavior.ts";
import Enemy from "../../Enemy.ts";


export default class rightHandBoss extends Enemy{
    static INFO = {dimensions: {width: 160, height: 220}, offset: {x: 20, y: 15}};
    static HP = 200;
    static DAMAGE = 3;
    static ASSET = "boss_right_hand";
    static DEFAULT_TEXTURE = "idle";
    static SPAWN_HEIGHT = [50, canvasDimensions.height - floorHeight - 100];
    static SHOOT_PROBABILITY = 0.01;

    constructor(){
        super(
            rightHandBoss.INFO,
            new Coordinates2D(ENEMY_SPAWN_X, Enemy.getASpawnHeight(rightHandBoss.SPAWN_HEIGHT)+10),
            rightHandBoss.HP,
            rightHandBoss.DAMAGE,
            rightHandBoss.ASSET,
            rightHandBoss.DEFAULT_TEXTURE,
            [new DefaultBehavior()]
            );
    }
    
}